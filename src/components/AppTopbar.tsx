import {
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbPageButton,
  BreadcrumbSeparator,
} from '@cognite/aura/components/breadcrumb';
import {
  Topbar,
  TopbarAction,
  TopbarBreadcrumbs,
  TopbarIcon,
  TopbarLeft,
  TopbarRight,
  TopbarThemeSwitcher,
} from '@cognite/aura/components/topbar';
import { IconBuildingFactory2, IconSparkles } from '@tabler/icons-react';

import { useAppTopbarViewModel } from '@/viewmodels/useAppTopbarViewModel';

export const APP_NAME = 'My Asset 360';

/**
 * The single Aura Topbar for the app: app mark and breadcrumbs on the left,
 * theme and Atlas on the right. Page actions live in the content below it.
 */
export function AppTopbar() {
  const vm = useAppTopbarViewModel();

  return (
    <Topbar className="sticky top-0 z-10 rounded-none">
      <TopbarLeft>
        <TopbarIcon>
          <IconBuildingFactory2 aria-hidden />
        </TopbarIcon>
        <TopbarBreadcrumbs aria-label="Breadcrumb">
          <BreadcrumbList>
            <BreadcrumbItem>
              {vm.hasAsset ? (
                <BreadcrumbPageButton onClick={vm.goHome}>{APP_NAME}</BreadcrumbPageButton>
              ) : (
                <BreadcrumbPage>{APP_NAME}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {vm.hasAsset ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="block max-w-xs truncate" title={vm.assetName}>
                    {vm.assetName}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </TopbarBreadcrumbs>
      </TopbarLeft>
      <TopbarRight>
        <TopbarThemeSwitcher theme={vm.theme} onThemeChange={vm.setTheme} />
        <TopbarAction variant="secondary" size="sm" onClick={vm.openAtlas}>
          <IconSparkles aria-hidden />
          Atlas
        </TopbarAction>
      </TopbarRight>
    </Topbar>
  );
}
