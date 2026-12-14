import { Flame, Trophy, Target, Clock, Star, Award, Medal, Zap, Moon, Sun, Crown, Gem, Rocket, Shield, Sunrise, Sunset, Sparkles, Snowflake, TrendingUp, BookOpen, Brain, Coffee, Heart, Layers, Timer, Calendar, Lock, Hourglass, Gauge } from 'lucide-react';

const MAP = { Flame, Trophy, Target, Clock, Star, Award, Medal, Zap, Moon, Sun, Crown, Gem, Rocket, Shield, Sunrise, Sunset, Sparkles, Snowflake, TrendingUp, BookOpen, Brain, Coffee, Heart, Layers, Timer, Calendar, Lock, Hourglass, Gauge };

export function BadgeGlyph({ name, size = 24, ...rest }) {
  const Icon = MAP[name] || Award;
  return <Icon size={size} {...rest} />;
}

export default function BadgeIcon({ badge, unlocked = true, size = 56 }) {
  return (
    <div className={`bicon r-${badge.rarity} ${unlocked ? 'is-on' : 'is-off'}`} style={{ width: size, height: size }} aria-hidden="true">
      {unlocked ? <BadgeGlyph name={badge.icon} size={Math.round(size * 0.46)} /> : <Lock size={Math.round(size * 0.4)} />}
    </div>
  );
}
