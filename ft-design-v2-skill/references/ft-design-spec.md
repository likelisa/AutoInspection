# FTDesignV2 Reference

This reference captures the FT personal finance terminal light-mode frontend design specification from the provided source text.

## 1. Color: Light Mode

### Primary

| Token | Hex | Usage |
| --- | --- | --- |
| Primary 6 | `#247CFF` | default |
| Primary 5 | `#4B99FF` | hover |
| Primary 7 | `#165BD2` | active |
| Primary 3 | `#9ACFFF` | disabled |
| Primary 2 | `#C1E2FF` | text disabled |
| Primary 1 | `#E8F5FF` | light background / white-bg hover |

### AI Colors

- AI color1: theme color, blue gradient
- AI color2: icon color, purple gradient
- AI color3: background color, light blue/purple
- AI color4: accent color, blue/cyan gradient
- AI color5: title color, deep blue
- AI color6: title color, dark to black-blue gradient
- AI color7: theme color, orange/yellow gradient

Note: the source text labels one item as a second `AI color4`. This reference normalizes that duplicate as `AI color6` to keep the sequence unambiguous while preserving the original intent.

### Functional Colors

#### Red: rise / profit / buy / error prompt

| Token | Hex | Usage |
| --- | --- | --- |
| Red 6 | `#F53F3F` | default |
| Red 5 | `#F76560` | hover |
| Red 7 | `#CB272D` | active |
| Red 3 | `#FBACA3` | disabled |
| Red 2 | `#FDCDC5` | text disabled |
| Red 1 | `#FFCECE` | light background / white-bg hover |

#### Warning

| Token | Hex | Usage |
| --- | --- | --- |
| Warning 6 | `#FF7D00` | default |
| Warning 5 | `#FF9A2E` | hover |
| Warning 7 | `#D25F00` | active |
| Warning 3 | `#FFCF8B` | disabled |
| Warning 2 | `#FFE4BA` | text disabled |
| Warning 1 | `#FFF7E8` | light background / white-bg hover |

#### Success: fall / loss / success prompt

| Token | Hex | Usage |
| --- | --- | --- |
| Success 6 | `#00B42A` | default |
| Success 5 | `#23C343` | hover |
| Success 7 | `#009A29` | active |
| Success 3 | `#7BE188` | disabled |
| Success 2 | `#AFF0B5` | text disabled |
| Success 1 | `#E8FFEA` | light background / white-bg hover |

#### Sell

Sell uses the same values as Primary:

| Token | Hex |
| --- | --- |
| Sell 6 | `#247CFF` |
| Sell 5 | `#4B99FF` |
| Sell 7 | `#165BD2` |
| Sell 3 | `#9ACFFF` |
| Sell 2 | `#C1E2FF` |
| Sell 1 | `#E8F5FF` |

### Extended Colors

#### Orange Red

| Token | Hex | Usage |
| --- | --- | --- |
| Orange Red 6 | `#FF6B00` | default |
| Orange Red 5 | `#FF8C2E` | hover |
| Orange Red 7 | `#D25100` | active |
| Orange Red 1 | `#FFF5E8` | light background / white-bg hover |

#### Cyan

| Token | Hex | Usage |
| --- | --- | --- |
| Cyan 6 | `#0FC6C2` | default |
| Cyan 5 | `#33D1C9` | hover |
| Cyan 7 | `#0AA5A8` | active |
| Cyan 1 | `#E8FFFB` | light background / white-bg hover |

#### Purple

| Token | Hex | Usage |
| --- | --- | --- |
| Purple 6 | `#722ED1` | default |
| Purple 5 | `#8D4EDA` | hover |
| Purple 7 | `#551DB0` | active |
| Purple 1 | `#E8FFFB` | light background / white-bg hover |

Note: the source assigns `Purple 1` the same value as `Cyan 1`. Keep it as-is unless the design team confirms a correction.

### Text and Icon Colors

| Token | Value |
| --- | --- |
| Font Gy4 | `rgba(0, 0, 0, 0.26)` |
| Font Gy3 | `rgba(0, 0, 0, 0.40)` |
| Font Gy2 | `rgba(0, 0, 0, 0.60)` |
| Font Gy1 | `rgba(0, 0, 0, 0.90)` |

### Neutral Palette

| Token | Hex |
| --- | --- |
| White1 | `#FFFFFF` |
| Fill1 | `#F7F8FA` |
| Gray1 | `#F3F3F4` |
| Gray2 | `#EEEEF0` |
| Gray3 | `#E7E8EB` |
| Gray4 | `#DCDDE1` |
| Gray5 | `#C4C6CD` |
| Gray6 | `#A2A6B1` |
| Gray7 | `#858A99` |
| Gray8 | `#6F7686` |
| Gray9 | `#535D6D` |
| Gray10 | `#424A57` |

## 2. Color Tokens: Light Mode

### Neutral Tokens

| Token | Description | Value |
| --- | --- | --- |
| `@bg-color-page` | default page background | `Gray1` |
| `@bg-color-container` | primary container background / secondary page level | `White1` |
| `@bg-color-secondarycontainer` | secondary container background | `Gray1` |
| `@bg-color-component` | component background above primary container | `Fill1` |
| `@component-stroke` | default component divider | `Gray3` |
| `@component-border` | default border | `Gray4` |

### Interaction Tokens

| Token | Description | Value |
| --- | --- | --- |
| `@bg-color-container-active` | primary container click state | `Gray3` |
| `@bg-color-secondarycontainer-active` | secondary container click state | `Gray4` |
| `@bg-color-component-active` | component active background | `Gray6` |
| `@bg-color-component-disabled` | component disabled background | `Gray2` |

### Text and Icon Tokens

| Token | Value |
| --- | --- |
| `@text-color-primary` | `Font Gy1` |
| `@text-color-secondary` | `Font Gy2` |
| `@text-color-placeholder` | `Font Gy3` |
| `@text-color-disabled` | `Font Gy4` |
| `@text-colort-anti` | `White1` |
| `@text-color-brand` | `Primary 6` |
| `@text-color-link` | `Primary 6` |

### Brand Tokens

| Token | Value |
| --- | --- |
| `@brand-color` | `Primary6 / Sell6` |
| `@brand-color-active` | `Primary7` |
| `@brand-color-disabled` | `Primary3` |
| `@brand-color-focus` | `Primary1` |
| `@brand-color-light` | `Primary1` |
| `@brand-color-light-active` | `Primary2` |

### Error Tokens

| Token | Value |
| --- | --- |
| `@error-color` | `Red6` |
| `@error-color-active` | `Red7` |
| `@error-color-disabled` | `Red3` |
| `@error-color-focus` | `Red2` |
| `@error-color-light` | `Red1` |

### Warning Tokens

| Token | Value |
| --- | --- |
| `@warning-color` | `Warning6` |
| `@warning-color-active` | `Warning7` |
| `@warning-color-disabled` | `Warning3` |
| `@warning-color-focus` | `Warning2` |
| `@warning-color-light` | `Warning1` |

### Success Tokens

| Token | Value |
| --- | --- |
| `@success-color` | `Success6` |
| `@success-color-active` | `Success7` |
| `@success-color-disabled` | `Success3` |
| `@success-color-focus` | `Success2` |
| `@success-color-light` | `Success1` |

## 3. Radius

| Token | Value | Usage |
| --- | --- | --- |
| `@radius-small` | `2px` | tiny components under 28px, badges, tags |
| `@radius-default` | `6px` | buttons, inputs, tags |
| `@radius-large` | `8px` | cards |
| `@radius-extraLarge` | `10px` | dialogs, popovers, pickers |
| `@radius-round` | `999px` | pill components |
| `@radius-circle` | `50%` | circular components |

## 4. Typography Styles

### Display

| Token | Value |
| --- | --- |
| `@font-size-displayLarge` | `64px` |
| `@font-size-displayMedium` | `48px` |

### Headline

| Token | Value |
| --- | --- |
| `@font-size-headlineLarge` | `36px` |
| `@font-size-headlineMedium` | `28px` |
| `@font-size-headlineSmall` | `24px` |

### Body

| Token | Value |
| --- | --- |
| `@font-size-bodyLarge` | `16px` |
| `@font-size-bodyMedium` | `14px` |
| `@font-size-bodySmall` | `12px` |
| `@font-size-bodyExtraSmall` | `10px` |

### Other Sizes

| Group | Token | Value |
| --- | --- | --- |
| Title | `titleExtraLarge` | `20px` |
| Title | `titleLarge` | `18px` |
| Title | `titleMedium` | `16px` |
| Title | `titleSmall` | `14px` |
| Mark | `markLarge` | `16px` |
| Mark | `markMedium` | `14px` |
| Mark | `markSmall` | `12px` |
| Mark | `markExtraSmall` | `10px` |
| Link | `linkLarge` | `16px` |
| Link | `linkMedium` | `14px` |
| Link | `linkSmall` | `12px` |

## 5. System Fonts

### Platform Fonts

- iOS Chinese: `PingFang SC` with `Light`, `Regular`, `Medium`
- iOS English / numbers: `Roboto`
- Android Chinese: `Source Han Sans` or system default
- Android English / numbers: `Roboto`

### Type Rhythm

| Size | Weight | Line Height | Usage |
| --- | --- | --- | --- |
| `24pt` | `Regular/Medium` | `32` | extra large title |
| `20pt` | `Regular/Medium` | `28` | important title |
| `18pt` | `Regular/Medium` | `26` | scoring or reading-focused title |
| `16pt` | `Regular/Medium` | `24` | buttons and most action text |
| `14pt` | `Regular` | `22` | most secondary text |
| `12pt` | `Regular` | `20` | auxiliary information |
| `11pt` | `Regular` | `18` | badge counts or supplementary text |
| `10pt` | `Regular` | `16` | supplementary assistive text |
| `9pt` | `Regular` | `14` | small labels |

## 6. Effect Styles

| Token | Usage | CSS |
| --- | --- | --- |
| `@td-shadow-1` | hover for components like table/tree drag states | `box-shadow: 0 1px 10px rgba(0, 0, 0, 0.05), 0 4px 5px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.12);` |
| `@td-shadow-2` | dropdowns, menus, confirmation bubbles, selectors | `box-shadow: 0 3px 14px 2px rgba(0, 0, 0, 0.05), 0 8px 10px 1px rgba(0, 0, 0, 0.06), 0 5px 5px -3px rgba(0, 0, 0, 0.10);` |
| `@td-shadow-3` | alerts, dialogs, global notices | `box-shadow: 0 6px 30px 5px rgba(0, 0, 0, 0.05), 0 16px 24px 2px rgba(0, 0, 0, 0.04), 0 8px 10px -5px rgba(0, 0, 0, 0.08);` |

## 7. Scroll Logic

Apply these rules when the page structure matches the described scenario:

1. Top and bottom navigation stay fixed while content scrolls.
2. Key information blocks stay pinned at the top when users need persistent visibility of core data or status.
3. Global tabs stay pinned at the top.
4. List and table headers stay pinned at the top while data rows scroll.
