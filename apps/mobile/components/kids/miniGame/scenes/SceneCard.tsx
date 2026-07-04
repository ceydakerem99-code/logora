import { View, Text } from 'react-native';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../../lib/kids/theme';
import type { SpeechPrompt } from '../../../../lib/kids/games';

interface SceneCardProps {
  emoji: string;
  title: string;
  prompt: SpeechPrompt;
  accentColor: string;
  children?: React.ReactNode;
}

export function SceneCard({ emoji, title, prompt, accentColor, children }: SceneCardProps) {
  return (
    <View style={{ marginHorizontal: 16, marginBottom: 12 }}>
      <View
        style={{
          borderRadius: 24,
          padding: 20,
          alignItems: 'center',
          backgroundColor: KIDS_THEME.paper,
          borderWidth: 4,
          borderColor: 'rgba(255,255,255,0.5)',
          ...STORYBOOK_SHADOW.card,
        }}
      >
        <Text style={{ fontSize: 48, marginBottom: 4 }}>{emoji}</Text>
        <Text
          style={{
            fontSize: 10,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 1,
            color: accentColor,
            marginBottom: 4,
          }}
        >
          {title}
        </Text>
        <Text style={{ fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: KIDS_THEME.ink }}>
          {prompt.displayText}
        </Text>
        {children}
      </View>
    </View>
  );
}
