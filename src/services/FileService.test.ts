import { beforeEach, describe, expect, it, vi } from 'vitest';

import { httpError, makeFakeFiles, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeFiles, FakeInstances } from '@/__mocks__/cdfClient';
import { rawFile, ref } from '@/__mocks__/instances';
import type { FileItem } from '@/domain/models';
import { immediateScheduler } from '@/lib/requestScheduler';

import { DmsFileService, MAX_TEXT_PREVIEW_CHARS } from './FileService';
import type { FetchFn } from './FileService';

describe(DmsFileService.name, () => {
  let instances: FakeInstances;
  let files: FakeFiles;
  let fetchFn: ReturnType<typeof vi.fn<FetchFn>>;
  let service: DmsFileService;

  beforeEach(() => {
    instances = makeFakeInstances();
    files = makeFakeFiles();
    fetchFn = vi.fn<FetchFn>(() => Promise.resolve(response(new TextEncoder().encode('hello'))));
    service = new DmsFileService(instances, files, fetchFn, immediateScheduler);
  });

  describe('listForAsset', () => {
    it('searches files with containsAny on assets and sorts by name', async () => {
      instances.search.mockResolvedValue({
        items: [rawFile('b', { name: 'Zeta.pdf' }), rawFile('a', { name: 'Alpha.pdf' })],
      });

      const result = await service.listForAsset(ref('pump'));

      expect(instances.search).toHaveBeenCalledWith({
        view: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteFile', version: 'v1' },
        instanceType: 'node',
        filter: {
          containsAny: {
            property: ['cdf_cdm', 'CogniteFile/v1', 'assets'],
            values: [{ space: 'test-instances', externalId: 'pump' }],
          },
        },
        limit: 1000,
      });
      expect(result.items.map((item) => item.name)).toEqual(['Alpha.pdf', 'Zeta.pdf']);
      expect(result.isTruncated).toBe(false);
    });

    it('reports truncation when the search limit is reached', async () => {
      instances.search.mockResolvedValue({ items: Array.from({ length: 1000 }, (_, index) => rawFile(`f${index}`)) });

      expect((await service.listForAsset(ref('pump'))).isTruncated).toBe(true);
    });

    it('reads a smaller page when asked and reports truncation against it', async () => {
      instances.search.mockResolvedValue({ items: Array.from({ length: 100 }, (_, index) => rawFile(`f${index}`)) });

      const files = await service.listForAsset(ref('pump'), 100);

      expect(instances.search).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }));
      expect(files.isTruncated).toBe(true);
    });

    it('propagates request errors', async () => {
      instances.search.mockRejectedValue(httpError(500));

      await expect(service.listForAsset(ref('pump'))).rejects.toThrow('Request failed');
    });
  });

  describe('searchByText', () => {
    it('searches file names and descriptions for the text', async () => {
      instances.search.mockResolvedValue({ items: [rawFile('pid', { name: 'P&ID 23-TT-92532.pdf' })] });

      const result = await service.searchByText('23-TT-92532');

      expect(instances.search).toHaveBeenCalledWith({
        view: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteFile', version: 'v1' },
        instanceType: 'node',
        query: '23-TT-92532',
        properties: ['name', 'description'],
        limit: 10,
      });
      expect(result.map((item) => item.name)).toEqual(['P&ID 23-TT-92532.pdf']);
    });

    it('propagates request errors', async () => {
      instances.search.mockRejectedValue(httpError(500));

      await expect(service.searchByText('tag')).rejects.toThrow('Request failed');
    });
  });

  describe('getDownloadUrl', () => {
    it('requests a download link by instanceId', async () => {
      const url = await service.getDownloadUrl(ref('manual'));

      expect(files.getDownloadUrls).toHaveBeenCalledWith([{ instanceId: ref('manual') }]);
      expect(url).toBe('https://files.cognite.test/f');
    });

    it('fails clearly when CDF returns no link', async () => {
      files.getDownloadUrls.mockResolvedValue([]);

      await expect(service.getDownloadUrl(ref('manual'))).rejects.toThrow('no download link');
    });
  });

  describe('getContent', () => {
    it('returns PDF bytes', async () => {
      fetchFn.mockResolvedValue(response(new Uint8Array([37, 80, 68, 70])));

      const content = await service.getContent(file('Manual.pdf', 'application/pdf'));

      expect(fetchFn).toHaveBeenCalledWith('https://files.cognite.test/f');
      expect(content).toEqual({ kind: 'pdf', data: new Uint8Array([37, 80, 68, 70]) });
    });

    it('returns images as a data URL', async () => {
      fetchFn.mockResolvedValue(response(new TextEncoder().encode('png')));

      const content = await service.getContent(file('photo.png'));

      expect(content).toEqual({ kind: 'image', src: 'data:image/png;base64,cG5n' });
    });

    it('returns text and marks long files as truncated', async () => {
      const long = 'x'.repeat(MAX_TEXT_PREVIEW_CHARS + 5);
      fetchFn.mockResolvedValue(response(new TextEncoder().encode(long)));

      const content = await service.getContent(file('log.txt'));

      expect(content).toMatchObject({ kind: 'text', isTruncated: true });
      expect(content.kind === 'text' ? content.text.length : 0).toBe(MAX_TEXT_PREVIEW_CHARS);
    });

    it('does not download unsupported files', async () => {
      expect(await service.getContent(file('report.docx'))).toEqual({ kind: 'unsupported' });
      expect(files.getDownloadUrls).not.toHaveBeenCalled();
    });

    it('fails clearly when the download fails', async () => {
      fetchFn.mockResolvedValue(response(new Uint8Array(), 403));

      await expect(service.getContent(file('Manual.pdf'))).rejects.toThrow('HTTP 403');
    });
  });
});

function file(name: string, mimeType?: string): FileItem {
  return { ref: ref('f'), name, mimeType, isUploaded: true };
}

function response(bytes: Uint8Array, status: number = 200): Awaited<ReturnType<FetchFn>> {
  return {
    ok: status >= 200 && status < 300,
    status,
    arrayBuffer: () => Promise.resolve(bytes.slice().buffer),
    text: () => Promise.resolve(new TextDecoder().decode(bytes)),
  };
}
