import { createScope } from './scope';
import { initFaq } from './faq';
import { initReveal } from './reveal';
import { initAboutLeague, initSquadSteps, initSelectionTrials, initRoadmap, initExplore, initFaqCta, initPlayersModules, initFranchiseModules, initSponsorModules } from './aboutLeague';
import { initCountdown } from './countdown';
import { initLed } from './led';
import { initPackages, initCitySlots, initRoles, initJourney } from './franchise';
import { initPlayers } from './players';

type Cleanup = void | (() => void);

// Attaches every per-page behaviour. Each one looks for its own markup and quietly does nothing
// when the current page does not contain it, exactly like iclt10.in's feature modules.
export function initPageBehaviors() {
  const scope = createScope();
  const cleanups: Cleanup[] = [
    initFaq(scope),
    initReveal(scope),
    initAboutLeague(scope),
    initSquadSteps(scope),
    initSelectionTrials(scope),
    initRoadmap(scope),
    initExplore(scope),
    initFaqCta(scope),
    initPlayersModules(scope),
    initFranchiseModules(scope),
    initSponsorModules(scope),
    initCountdown(scope),
    initLed(scope),
    initPackages(scope),
    initCitySlots(scope),
    initRoles(scope),
    initJourney(scope),
    initPlayers(scope),
  ];
  return () => {
    cleanups.forEach((c) => typeof c === 'function' && c());
    scope.dispose();
  };
}
