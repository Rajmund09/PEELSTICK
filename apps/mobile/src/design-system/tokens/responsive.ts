/**
 * Responsive layout hook for Phone, Tablet, and Desktop viewports.
 */
import { useWindowDimensions } from 'react-native';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  columns: number;
  wallColumns: number;
  horizontalPadding: number;
  maxContentWidth: number;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;
  const isPhone = width < 680;

  const columns = width >= 1200 ? 6 : width >= 960 ? 5 : width >= 680 ? 4 : width >= 380 ? 3 : 2;
  const wallColumns = width >= 1120 ? 3 : width >= 680 ? 2 : 1;
  const horizontalPadding = isDesktop ? 32 : isTablet ? 24 : 16;
  const maxContentWidth = 1240;

  return {
    width,
    height,
    isPhone,
    isTablet,
    isDesktop,
    columns,
    wallColumns,
    horizontalPadding,
    maxContentWidth,
  };
}
