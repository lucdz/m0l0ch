import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { triggerEnding, completeRequirement } from '../store/gameSlice';

export const useGameState = () => {
  const dispatch = useDispatch<AppDispatch>();
  const game = useSelector((state: RootState) => state.game);
  const evidence = useSelector((state: RootState) => state.evidence.items);
  const links = useSelector((state: RootState) => state.evidence.links);

  // Phase 1 progression check
  const checkPhase1Completion = () => {
    const keyEvidenceIds = Object.values(evidence)
      .filter((ev) => ev.isKeyEvidence)
      .map((ev) => ev.id);

    // Count key evidence found
    const keyEvidenceCount = keyEvidenceIds.length;

    // Count cross-refs between key evidence
    let crossRefCount = 0;
    keyEvidenceIds.forEach((id) => {
      if (links[id]) {
        const linksToOtherKey = links[id].filter((link) =>
          keyEvidenceIds.includes(link.targetEvidenceId)
        );
        crossRefCount += linksToOtherKey.length;
      }
    });

    // Requirements for Phase 1 ending
    const requirements = {
      minKeyEvidence: keyEvidenceCount >= 5,
      minCrossRefs: crossRefCount >= 3,
      doubtMeterReasonable: game.doubtMeter < 80,
    };

    return {
      isComplete: requirements.minKeyEvidence && requirements.minCrossRefs,
      requirements,
      stats: { keyEvidenceCount, crossRefCount },
    };
  };

  // Determine ending type
  const determineEnding = () => {
    const completion = checkPhase1Completion();

    if (!completion.isComplete) {
      return {
        type: 'A' as const,
        title: 'The Cold Case Continues',
        message:
          'Unable to identify the perpetrator with certainty. The case remains unsolved. M0L0CH is still out there.',
      };
    }

    if (game.doubtMeter > 75) {
      return {
        type: 'B' as const,
        title: 'The Consumed',
        message:
          'Your judgment was clouded by the psychological warfare. You accused the wrong person. An innocent life was destroyed, and M0L0CH remains free—watching, laughing.',
      };
    }

    // Ending C requires perfect logic AND specific evidence links
    const suspiciousEmail = Object.values(evidence).find(
      (e) => e.title.includes('Suspicious Email')
    );
    const systemLogs = Object.values(evidence).find(
      (e) => e.title.includes('System Event Logs')
    );
    const keylogger = Object.values(evidence).find(
      (e) => e.title.includes('Unknown EXE')
    );

    const hasOptimalPath =
      suspiciousEmail &&
      systemLogs &&
      keylogger &&
      links[suspiciousEmail.id]?.some(
        (l) => l.targetEvidenceId === systemLogs.id
      ) &&
      links[systemLogs.id]?.some((l) => l.targetEvidenceId === keylogger.id);

    if (hasOptimalPath) {
      return {
        type: 'C' as const,
        title: 'The One Real Clue',
        message:
          'Against the odds, you pieced together the real pattern. M0L0CH made one mistake—underestimating you. The hunt continues with a single confirmed lead. The game is far from over.',
      };
    }

    return {
      type: 'A' as const,
      title: 'The Cold Case Continues',
      message:
        'You built a case, but it lacks the precision needed. The investigation stalls. Somewhere out there, M0L0CH prepares the next move.',
    };
  };

  // Trigger ending
  const completePhase1 = () => {
    const ending = determineEnding();
    dispatch(
      triggerEnding({
        endingType: ending.type,
        narrative: `${ending.title}\n\n${ending.message}`,
      })
    );
  };

  return {
    checkPhase1Completion,
    determineEnding,
    completePhase1,
    game,
    evidence,
  };
};
