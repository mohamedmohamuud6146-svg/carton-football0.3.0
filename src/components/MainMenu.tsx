import { useMemo } from 'react';
import {
  Coins,
  Gift,
  Globe,
  Home,
  Monitor,
  PackageOpen,
  Play,
  Settings,
  Shield,
  ShoppingBag,
  Sliders,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react';
import { getCoachById } from '../data/coaches';
import { HOME_KIT, getEffectivePlayer, getPlayerById } from '../data/players';
import { ARCADE_FEATURE_COUNT } from '../game/arcadeSystems';
import { useDeviceProfile } from '../hooks/useDeviceProfile';
import { useLiveConfig } from '../services/liveConfigClient';
import type { AppScreen, GameSettings, SaveData } from '../types/game';
import { getDailyRewardStatus } from '../utils/storage';
import { PlayerCard } from './PlayerCard';
import { getSeasonHubBadges } from './SeasonHubModal';
import heroStadiumBg from '../assets/images/efootball_hero_stadium_1797683395482.jpg';

interface MainMenuProps {
  save: SaveData;
  onNavigate: (screen: AppScreen) => void;
  onOpenMatchHub: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
}

export function MainMenu({
  save,
  onNavigate,
  onOpenMatchHub,
  onUpdateSettings,
}: MainMenuProps) {
  const isAr = save.settings.language === 'ar';
  const device = useDeviceProfile();
  const isCompactUI =
    save.settings.controlMode === 'TOUCH'
      ? true
      : save.settings.controlMode === 'DESKTOP'
      ? false
      : device.isMobile || (device.isTablet && !device.isLandscape);

  const activeIds = save.lineup11Ids;

  const lineupPlayers = useMemo(
    () =>
      activeIds
        .map((id) => getEffectivePlayer(getPlayerById(id), save.playerLevels[id] ?? 1))
        .sort((a, b) => b.ovr - a.ovr),
    [activeIds, save.playerLevels],
  );

  const teamOvr = Math.round(
    lineupPlayers.reduce((sum, pl) => sum + pl.ovr, 0) / Math.max(1, lineupPlayers.length),
  );
  const featuredStars = lineupPlayers.slice(0, 3);
  const activeCoach = getCoachById(save.settings.coachId);
  const activeFormation = save.settings.formation11;

  const { config: liveConfig } = useLiveConfig();
  const unclaimedEvents = liveConfig.events.filter(
    (e) => !(save.claimedEventIds ?? []).includes(e.id),
  ).length;
  const unclaimedGifts = liveConfig.gifts.filter(
    (g) => !(save.claimedGiftIds ?? []).includes(g.id),
  ).length;
  const liveBannerText = isAr
    ? liveConfig.settings.announcementAr || liveConfig.settings.announcementEn
    : liveConfig.settings.announcementEn || liveConfig.settings.announcementAr;

  const dailyStatus = getDailyRewardStatus(save);
  const seasonBadges = getSeasonHubBadges(save);
  const rewardsReadyCount =
    (dailyStatus.alreadyClaimed ? 0 : 1) +
    (seasonBadges.freeSpinReady ? 1 : 0) +
    seasonBadges.claimableMissions +
    unclaimedEvents +
    unclaimedGifts;

  const navLinks: Array<{ label: string; screen?: AppScreen; action?: () => void; active?: boolean }> = [
    { label: isAr ? 'الرئيسية' : 'Home', active: true },
    { label: isAr ? 'فريقي' : 'Squad', screen: 'SQUAD' },
    { label: isAr ? 'المكافآت' : 'Rewards', screen: 'REWARDS' },
    { label: isAr ? 'الباكات' : 'Packs', screen: 'PACKS' },
    { label: isAr ? 'الكأس' : 'Cup', screen: 'CUP' },
  ];

  const menuTiles = [
    {
      id: 'squad',
      label: isAr ? 'فريقي' : 'My Team',
      sub: `OVR ${teamOvr}`,
      icon: Shield,
      accent: 'text-cyan-300',
      onClick: () => onNavigate('SQUAD'),
    },
    {
      id: 'rewards',
      label: isAr ? 'المكافآت' : 'Rewards',
      sub:
        rewardsReadyCount > 0
          ? isAr
            ? `${rewardsReadyCount} جاهزة`
            : `${rewardsReadyCount} ready`
          : isAr
          ? 'يومي وموسمي'
          : 'Daily & Season',
      icon: Gift,
      accent: 'text-amber-300',
      onClick: () => onNavigate('REWARDS'),
    },
    {
      id: 'packs',
      label: isAr ? 'الباكات' : 'Packs',
      sub: isAr ? 'فتح البطاقات' : 'Open Drops',
      icon: PackageOpen,
      accent: 'text-sky-300',
      onClick: () => onNavigate('PACKS'),
    },
    {
      id: 'cup',
      label: isAr ? 'الكأس' : 'Cup',
      sub: isAr ? 'خروج المغلوب' : 'Knockout',
      icon: Trophy,
      accent: 'text-emerald-300',
      onClick: () => onNavigate('CUP'),
    },
    {
      id: 'friends',
      label: isAr ? 'فرند ماتش' : 'Friends',
      sub: isAr ? 'أونلاين / محلي' : 'Online / Local',
      icon: Users,
      accent: 'text-cyan-200',
      onClick: () => onNavigate('MULTIPLAYER'),
    },
    {
      id: 'store',
      label: isAr ? 'المتجر' : 'Shop',
      sub: isAr ? 'عروض النادي' : 'Club Offers',
      icon: ShoppingBag,
      accent: 'text-blue-200',
      onClick: () => onNavigate('STORE'),
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between text-white overflow-y-auto pitch-scroll bg-[#030820]">
      {/* Full-bleed Stadium Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <img
          src={heroStadiumBg}
          alt="Stadium"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-78 scale-[1.02]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 42%, rgba(6, 20, 56, 0.22) 0%, rgba(3, 8, 30, 0.62) 55%, rgba(2, 6, 22, 0.92) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(2, 7, 26, 0.86) 0%, rgba(3, 9, 32, 0.45) 55%, rgba(2, 7, 26, 0.58) 100%)',
          }}
        />
      </div>

      {/* Clean 3-Zone Top Bar */}
      <header className="relative z-10 w-full flex items-center justify-between gap-8 px-5 sm:px-8 lg:px-12 py-3.5 safe-pad-x safe-pad-t border-b border-white/10 bg-[#030820]/70 backdrop-blur-md">
        <div
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 italic"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          PRO PITCH 2027
        </div>

        {!isCompactUI && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-200">
            {navLinks.map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  if (tab.action) tab.action();
                  else if (tab.screen) onNavigate(tab.screen);
                }}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  tab.active
                    ? 'text-cyan-300 border-b border-cyan-300'
                    : 'hover:text-white border-b border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs font-bold tabular-nums whitespace-nowrap text-amber-300 me-1">
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span>{save.coins.toLocaleString()}</span>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span className="text-sky-200">{(save.gp ?? 0).toLocaleString()} GP</span>
          </div>

          <button
            type="button"
            onClick={() => {
              const cur = save.settings.controlMode ?? 'AUTO';
              const next = cur === 'AUTO' ? 'TOUCH' : cur === 'TOUCH' ? 'DESKTOP' : 'AUTO';
              onUpdateSettings({ controlMode: next });
            }}
            title={isAr ? 'تبديل وضع الواجهة' : 'Toggle Interface Mode'}
            className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 hover:bg-white/10 text-slate-200 cursor-pointer"
          >
            {isCompactUI ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ language: isAr ? 'en' : 'ar' })}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-white border border-white/15 rounded-lg hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isAr ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ADMIN')}
            title={isAr ? 'لوحة تحكم اللعبة' : 'Control App'}
            aria-label={isAr ? 'لوحة تحكم اللعبة' : 'Control App'}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-cyan-300/35 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('SETTINGS')}
            aria-label={isAr ? 'الإعدادات' : 'Settings'}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 hover:bg-white/10 text-white cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {(liveBannerText || liveConfig.settings.maintenanceNotice) && (
        <div
          className={`relative z-10 w-full px-4 py-1.5 text-center text-xs font-extrabold border-b ${
            liveConfig.settings.maintenanceNotice
              ? 'bg-amber-500/25 border-amber-300/40 text-amber-100'
              : 'bg-cyan-500/18 border-cyan-300/30 text-cyan-100'
          }`}
        >
          {liveConfig.settings.maintenanceNotice && (
            <span className="me-2">
              {isAr ? '⚠ تنبيه صيانة:' : '⚠ Maintenance:'}
            </span>
          )}
          <span>{liveBannerText}</span>
        </div>
      )}

      {/* Clean Minimal Stadium Hero (No Play Mode Clutter or Rewards Dump) */}
      <main
        className={`relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 flex flex-col justify-between gap-8 ${
          isCompactUI ? 'pb-24' : ''
        }`}
      >
        <section className="my-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg flex flex-col gap-4">
            <div className="text-xs font-bold text-cyan-200/95 flex flex-wrap items-center gap-2">
              <span className="text-white">{isAr ? HOME_KIT.nameAr : HOME_KIT.name}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="tabular-nums text-amber-300">OVR {teamOvr}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="text-emerald-300 tabular-nums">{save.settings.mode.toUpperCase()}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="tabular-nums">{activeFormation}</span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="text-slate-200">{isAr ? activeCoach.nameAr : activeCoach.name}</span>
            </div>

            <h1
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.03] italic drop-shadow-2xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              {isAr ? 'موسم الأبطال 2027' : 'Championship Season 2027'}
            </h1>

            <p className="text-sm text-slate-200/92 leading-relaxed max-w-md">
              {isAr
                ? 'النسخة النهائية 11 ضد 11: نجيلة ثلاثية الأبعاد واقعية، أجسام لاعبين احترافية، رسوميات تلقائية حسب الفريمات، تاكلينج وبطاقات وتكتيكات حية.'
                : 'Final 11v11 edition: lush 3D grass turf, sculpted athletic player bodies, FPS-adaptive graphics, live tactics, possession & referee cards.'}
            </p>

            {/* Single Primary Focal Action — Modes Live Inside Match Hub */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenMatchHub}
                className="flex items-center justify-center gap-2.5 px-8 py-3.5 bg-cyan-400 hover:bg-cyan-300 text-[#030a24] font-black text-base rounded-lg transition-transform active:scale-95 cursor-pointer shadow-xl whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-[#030a24]" />
                <span>{isAr ? 'دخول المباريات' : 'Enter Match Hub'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('SQUAD')}
                className="flex items-center justify-center gap-2 px-5 py-3.5 bg-[#050e2e]/80 hover:bg-[#0a1b52]/90 border border-white/20 text-white font-bold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Shield className="w-4 h-4 text-cyan-300" />
                <span>{isAr ? 'خطة الفريق' : 'Game Plan'}</span>
              </button>
            </div>
          </div>

          {/* Fanned Top 3 Star Cards */}
          <div className="hidden sm:flex items-center justify-center lg:justify-end -space-x-5 rtl:space-x-reverse pe-2 shrink-0">
            {featuredStars.map((star, idx) => (
              <div
                key={star.id}
                style={{
                  transform:
                    idx === 0
                      ? 'rotate(-7deg) translateY(8px)'
                      : idx === 1
                      ? 'translateY(-8px) scale(1.06)'
                      : 'rotate(7deg) translateY(8px)',
                  zIndex: idx === 1 ? 10 : 5 - idx,
                }}
              >
                <PlayerCard
                  player={star}
                  isAr={isAr}
                  kitColor={HOME_KIT.primary}
                  accentColor={HOME_KIT.accent}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Clean Minimal Bottom Navigation Grid (Rewards Separated in Own Menu) */}
        <section className={`grid gap-2.5 w-full ${isCompactUI ? 'grid-cols-3' : 'grid-cols-3 lg:grid-cols-6'}`}>
          {menuTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className="flex items-center gap-3 px-4 py-3.5 rounded-lg border border-white/12 bg-[#040c28]/80 hover:bg-[#0a1a4e]/90 backdrop-blur-md text-start transition-colors cursor-pointer"
              >
                <Icon className={`w-5 h-5 shrink-0 ${tile.accent}`} />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-white truncate whitespace-nowrap">
                    {tile.label}
                  </div>
                  <div className="text-[11px] text-slate-300/80 truncate whitespace-nowrap">
                    {tile.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      {/* Mobile Bottom Dock OR Quiet Desktop Footer */}
      {isCompactUI ? (
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#030820]/95 border-t border-white/10 safe-pad-b flex items-center justify-around py-2 backdrop-blur-md">
          <button type="button" className="flex flex-col items-center gap-0.5 text-cyan-300 text-[10px] font-bold cursor-pointer">
            <Home className="w-5 h-5" />
            <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          </button>
          <button type="button" onClick={() => onNavigate('SQUAD')} className="flex flex-col items-center gap-0.5 text-slate-300 text-[10px] font-semibold cursor-pointer">
            <Shield className="w-5 h-5" />
            <span>{isAr ? 'فريقي' : 'Squad'}</span>
          </button>
          <button type="button" onClick={() => onNavigate('REWARDS')} className="flex flex-col items-center gap-0.5 text-amber-300 text-[10px] font-bold cursor-pointer">
            <Gift className="w-5 h-5" />
            <span>{isAr ? 'المكافآت' : 'Rewards'}</span>
          </button>
          <button type="button" onClick={() => onNavigate('PACKS')} className="flex flex-col items-center gap-0.5 text-slate-300 text-[10px] font-semibold cursor-pointer">
            <PackageOpen className="w-5 h-5" />
            <span>{isAr ? 'الباكات' : 'Packs'}</span>
          </button>
          <button type="button" onClick={() => onNavigate('STORE')} className="flex flex-col items-center gap-0.5 text-slate-300 text-[10px] font-semibold cursor-pointer">
            <ShoppingBag className="w-5 h-5" />
            <span>{isAr ? 'المتجر' : 'Shop'}</span>
          </button>
        </nav>
      ) : (
        <footer className="relative z-10 w-full px-5 sm:px-8 lg:px-12 py-2.5 border-t border-white/10 bg-[#030820]/80 flex items-center justify-between text-xs text-slate-300/80">
          <div className="flex items-center gap-2.5 tabular-nums">
            <span>{isAr ? 'السجل:' : 'Record:'} {save.wins}W-{save.draws}D-{save.losses}L</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'الأهداف:' : 'Goals:'} {save.goalsScored}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'البطولات:' : 'Cups:'} {save.cup.titles}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'اللاعبون:' : 'Club:'} {save.ownedPlayerIds.length}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('ADMIN')}
              className="text-cyan-300 hover:text-cyan-200 font-bold transition-colors cursor-pointer"
            >
              {isAr ? 'لوحة التحكم' : 'Control App'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('SETTINGS')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {isAr ? `الإعدادات والمميزات (${ARCADE_FEATURE_COUNT})` : `Settings & ${ARCADE_FEATURE_COUNT} Features`}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
