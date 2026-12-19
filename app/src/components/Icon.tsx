import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'map' | 'focus' | 'flame'
  | 'path' | 'calendar' | 'award' | 'book' | 'user' | 'back' | 'edit' | 'check' | 'plus' | 'chevron' | 'link' | 'share' | 'sync' | 'bell';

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
      {name === 'bell' && <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" {...p} />}
    </Svg>
  );
}
