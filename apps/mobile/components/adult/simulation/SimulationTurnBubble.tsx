import { View } from 'react-native';
import { SP, RADIUS } from '../../../lib/adult/theme';
import { useAdultTheme } from '../AdultThemeProvider';
import { AdultText } from '../AdultTypography';
import type { SimulationTurn } from '../../../lib/adult/simulation/types';

interface Props {
  turn: SimulationTurn;
  onReplay?: () => void;
  showMetrics?: boolean;
}

export function SimulationTurnBubble({ turn, showMetrics }: Props) {
  const theme = useAdultTheme();
  const isUser = turn.role === 'user';

  return (
    <View style={{
      alignSelf: isUser ? 'flex-end' : 'flex-start',
      maxWidth: '88%',
      marginBottom: SP.sm,
    }}>
      <View style={{
        backgroundColor: isUser ? theme.primaryMuted : theme.surface,
        borderRadius: RADIUS.lg,
        padding: SP.md,
        borderWidth: 1,
        borderColor: isUser ? theme.primary + '33' : theme.border,
      }}>
        <AdultText variant="caption" color="muted" style={{ marginBottom: SP.xs }}>
          {isUser ? 'Siz' : 'AI'}
        </AdultText>
        <AdultText variant="body">{turn.text}</AdultText>
        {showMetrics && turn.metrics && (
          <AdultText variant="caption" color="muted" style={{ marginTop: SP.sm }}>
            Telaffuz %{turn.metrics.pronunciationScore} · Akıcılık %{turn.metrics.fluencyScore}
            {turn.metrics.fillerWordCount > 0 ? ` · ${turn.metrics.fillerWordCount} dolgu sözcük` : ''}
          </AdultText>
        )}
      </View>
    </View>
  );
}
