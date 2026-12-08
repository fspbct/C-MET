import { getTheme, lightPalette, highContrastPalette } from '@/styles/theme';

describe('C-MET MUI Theme System', () => {
  test('generates valid light theme matching design tokens', () => {
    const theme = getTheme('light', 1.0);
    expect(theme.palette.primary.main).toBe(lightPalette.primary.main);
    expect(theme.palette.secondary.main).toBe(lightPalette.secondary.main);
    expect(theme.palette.mode).toBe('light');
    expect(theme.typography.fontFamily).toContain('Source Sans 3');
  });

  test('generates accessible high-contrast theme', () => {
    const contrastTheme = getTheme('contrast', 1.0);
    expect(contrastTheme.palette.mode).toBe('dark');
    expect(contrastTheme.palette.primary.main).toBe(highContrastPalette.primary.main);
    expect(contrastTheme.palette.background.default).toBe('#000000');
    expect(contrastTheme.palette.text.primary).toBe('#ffff00');
  });

  test('applies dynamic font scaling factors for A- / A / A+', () => {
    const standardTheme = getTheme('light', 1.0);
    const enlargedTheme = getTheme('light', 1.15);
    const reducedTheme = getTheme('light', 0.85);

    expect(parseFloat(enlargedTheme.typography.h1.fontSize)).toBeGreaterThan(
      parseFloat(standardTheme.typography.h1.fontSize)
    );
    expect(parseFloat(reducedTheme.typography.h1.fontSize)).toBeLessThan(
      parseFloat(standardTheme.typography.h1.fontSize)
    );
  });
});
