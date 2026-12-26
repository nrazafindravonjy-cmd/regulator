import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'map' | 'focus' | 'flame' | 'people' | 'pen' | 'doc' | 'folder' | 'wallet' | 'chart' | 'trash' | 'contact'
  | 'path' | 'calendar' | 'award' | 'book' | 'user' | 'back' | 'edit' | 'check' | 'plus' | 'chevron' | 'link' | 'share' | 'sync' | 'bell' | 'home' | 'gear' | 'camera';

/** Jeu d’icônes linéaires minimal, dessiné pour l’app. */
export function Icon({ name, size = 22, color = '#F2F2F7', stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'path' && (<><Circle cx="6" cy="18" r="2.5" {...p} /><Circle cx="18" cy="6" r="2.5" {...p} /><Path d="M8.5 18H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h5.5" {...p} /></>)}
      {name === 'calendar' && (<><Rect x="3.5" y="5" width="17" height="15.5" rx="4" {...p} /><Path d="M8 3v4M16 3v4M3.5 10h17" {...p} /><Circle cx="12" cy="15" r="1.2" fill={color} /></>)}
      {name === 'award' && (<><Circle cx="12" cy="9" r="5.5" {...p} /><Path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5" {...p} /></>)}
      {name === 'book' && (<><Path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 1 5 16z" {...p} /><Path d="M5 16a3.5 3.5 0 0 1 3.5-3.5H19M9 8h6" {...p} /></>)}
      {name === 'user' && (<><Circle cx="12" cy="8" r="4" {...p} /><Path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" {...p} /></>)}
      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...p} />}
      {name === 'chevron' && <Path d="M9 5l7 7-7 7" {...p} />}
      {name === 'edit' && <Path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" {...p} />}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'link' && <Path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" {...p} />}
      {name === 'share' && <Path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...p} />}
      {name === 'sync' && <Path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4" {...p} />}
      {name === 'map' && (<><Path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2z" {...p} /><Path d="M9 4.5v13M15 6.5v13" {...p} /></>)}
      {name === 'focus' && (<><Circle cx="12" cy="13" r="7.5" {...p} /><Path d="M12 9v4l2.5 2.5M9.5 2.5h5" {...p} /></>)}
      {name === 'flame' && <Path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4-3-6.5-4.5-10-1 2.5-2 3.5-3.5 4.5C9 7.5 8.5 6.5 8 5.5 6.5 7.5 5.5 10.5 5.5 14.5A6.5 6.5 0 0 0 12 21z" {...p} />}
      {name === 'people' && (<><Circle cx="9" cy="8.5" r="3.5" {...p} /><Path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" {...p} /></>)}
      {name === 'pen' && <Path d="M4 20l1-5L15.5 4.5a2.1 2.1 0 0 1 3 3L8 18zM13.5 6.5l3 3M4 20h16" {...p} />}
      {name === 'doc' && (<><Path d="M6.5 3h8l4 4v14h-12z" {...p} /><Path d="M14.5 3v4h4M9 12h6M9 16h6" {...p} /></>)}
      {name === 'folder' && <Path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" {...p} />}
      {name === 'wallet' && (<><Rect x="3.5" y="6" width="17" height="13" rx="3" {...p} /><Path d="M16 12.5h4.5M6 6l9-3 1.5 3" {...p} /></>)}
      {name === 'chart' && <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" {...p} />}
      {name === 'trash' && <Path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14" {...p} />}
      {name === 'contact' && (<><Rect x="4" y="3" width="16" height="18" rx="3" {...p} /><Circle cx="12" cy="10" r="2.8" {...p} /><Path d="M7.5 17.5a4.5 4.5 0 0 1 9 0" {...p} /></>)}
      {name === 'home' && <Path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-5v6h-4A1.5 1.5 0 0 1 4 19z" {...p} />}
      {name === 'gear' && (<><Circle cx="12" cy="12" r="3" {...p} /><Path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" {...p} /></>)}
      {name === 'camera' && (<><Path d="M3.5 8.5a2 2 0 0 1 2-2h2l1.5-2h6l1.5 2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" {...p} /><Circle cx="12" cy="13" r="3.5" {...p} /></>)}
      {name === 'bell' && <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" {...p} />}
    </Svg>
  );
}
