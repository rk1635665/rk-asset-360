import type { CogniteClient } from '@cognite/sdk';

import { imageMimeType, previewKind } from '@/domain/fileKind';
import { cdmView } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { FileContent, FileItem, Listing } from '@/domain/models';
import { parseFile } from '@/domain/parse';
import { bytesToBase64 } from '@/lib/base64';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { linkedToAssetFilter, SEARCH_LIMIT } from './relatedFilter';

export type FileInstancesClient = Pick<CogniteClient['instances'], 'search'>;
export type FilesClient = Pick<CogniteClient['files'], 'getDownloadUrls'>;
export type FetchFn = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'arrayBuffer' | 'text'>>;

/** "Possibly related" suggestions shown when no file is linked directly. */
export const RELATED_FILES_LIMIT = 10;

/** Text previews stop here so a large log can't freeze the page. */
export const MAX_TEXT_PREVIEW_CHARS = 200_000;

export interface FileService {
  /** Files whose `assets` list contains the asset, up to the search limit (FR-013). */
  listForAsset(asset: InstanceRef, limit?: number): Promise<Listing<FileItem>>;
  /**
   * Files whose name or description mentions `text` (typically the asset tag),
   * for "possibly related" suggestions when nothing is linked directly (FR-023).
   */
  searchByText(text: string, limit?: number): Promise<FileItem[]>;
  /** A short-lived download URL for the file, resolved by instanceId. */
  getDownloadUrl(file: InstanceRef): Promise<string>;
  /** File bytes in the form the preview needs; unsupported types aren't downloaded (FR-014). */
  getContent(file: FileItem): Promise<FileContent>;
}

export class DmsFileService implements FileService {
  private readonly instances: FileInstancesClient;
  private readonly files: FilesClient;
  private readonly fetchFn: FetchFn;
  private readonly scheduler: RequestScheduler;

  constructor(instances: FileInstancesClient, files: FilesClient, fetchFn: FetchFn, scheduler: RequestScheduler) {
    this.instances = instances;
    this.files = files;
    this.fetchFn = fetchFn;
    this.scheduler = scheduler;
  }

  async listForAsset(asset: InstanceRef, limit: number = SEARCH_LIMIT): Promise<Listing<FileItem>> {
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: cdmView('CogniteFile'),
        instanceType: 'node',
        filter: linkedToAssetFilter('CogniteFile', asset),
        limit,
      })
    );
    const items = response.items.map(parseFile);
    items.sort((a, b) => a.name.localeCompare(b.name));
    return { items, isTruncated: response.items.length >= limit };
  }

  async searchByText(text: string, limit: number = RELATED_FILES_LIMIT): Promise<FileItem[]> {
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: cdmView('CogniteFile'),
        instanceType: 'node',
        query: text,
        properties: ['name', 'description'],
        limit,
      })
    );
    return response.items.map(parseFile);
  }

  async getDownloadUrl(file: InstanceRef): Promise<string> {
    const [link] = await this.scheduler.run(() =>
      this.files.getDownloadUrls([{ instanceId: { space: file.space, externalId: file.externalId } }])
    );
    if (!link?.downloadUrl) throw new Error('CDF returned no download link for this file.');
    return link.downloadUrl;
  }

  async getContent(file: FileItem): Promise<FileContent> {
    const kind = previewKind(file);
    if (kind === 'unsupported') return { kind };

    const url = await this.getDownloadUrl(file.ref);
    const response = await this.fetchFn(url);
    if (!response.ok) throw new Error(`Couldn't download the file (HTTP ${response.status}).`);

    if (kind === 'pdf') return { kind, data: new Uint8Array(await response.arrayBuffer()) };
    if (kind === 'image') {
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { kind, src: `data:${imageMimeType(file)};base64,${bytesToBase64(bytes)}` };
    }
    const text = await response.text();
    return { kind, text: text.slice(0, MAX_TEXT_PREVIEW_CHARS), isTruncated: text.length > MAX_TEXT_PREVIEW_CHARS };
  }
}
