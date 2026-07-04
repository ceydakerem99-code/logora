import { useState, useEffect, useRef } from 'react';
import { View, SafeAreaView, Pressable, Alert, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BreathingGuide } from '../../components/adult/BreathingGuide';
import { PacingVisualizer } from '../../components/adult/PacingVisualizer';
import { AmbientParticles, useAdultTheme, AdultText, AdultCard, AdultButton } from '../../components/adult';
import { SP, RADIUS, MIN_TOUCH } from '../../lib/adult/theme';
import { speak } from '../../lib/safeSpeech';

type RelaxMode = 'breathing' | 'pacing' | 'calm_speech' | 'stutter_release' | 'confidence_warmup';

interface RelaxModeConfig {
  id: RelaxMode;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  duration: number;
  intro: {
    title: string;
    summary: string;
    steps: string[];
    tip: string;
  };
}

const MODES: RelaxModeConfig[] = [
  {
    id: 'breathing',
    label: 'Nefes Egzersizi',
    subtitle: '4-4-5 nefes döngüsü',
    icon: 'ellipse-outline',
    duration: 180,
    intro: {
      title: 'Nefes Egzersizi',
      summary: 'Konuşmadan önce sinir sistemini sakinleştirir. Omuz, çene ve ses tellerindeki gerginliği azaltır.',
      steps: [
        'Rahat bir pozisyonda oturun veya ayakta durun.',
        '4 saniye nefes alın — karnınız şişsin.',
        '4 saniye nefesi tutun — omuzlarınızı gevşetin.',
        '5 saniye yavaşça verin — dudaklarınızı zorlamadan.',
        'Döngüyü ekrandaki rehberi takip ederek sürdürün.',
      ],
      tip: 'Konuşma pratiğinden hemen önce 3 dakika yeterli olabilir.',
    },
  },
  {
    id: 'pacing',
    label: 'Tempo Kontrolü',
    subtitle: 'Konuşma hızını dengeleme',
    icon: 'speedometer-outline',
    duration: 120,
    intro: {
      title: 'Tempo Kontrolü',
      summary: 'Acele etmek akıcılığı bozar. Bu mod, kelimeleri eşit aralıklarla ve kontrollü tempoda söyleme alışkanlığı kazandırır.',
      steps: [
        'Ekranda vurgulanan kelimeye odaklanın.',
        'Her kelimeyi aynı hızda, net ve sakin söyleyin.',
        'Duraklamayı zorlama değil, bilinçli kullanın.',
        'Hızlandığınızı hissederseniz bir nefes alıp yavaşlayın.',
      ],
      tip: 'Hedef: dakikada 120 kelime civarı — anlaşılır ve rahat bir tempo.',
    },
  },
  {
    id: 'calm_speech',
    label: 'Sakin Konuşma',
    subtitle: 'Ses tonu ve kontrol',
    icon: 'volume-low-outline',
    duration: 150,
    intro: {
      title: 'Sakin Konuşma',
      summary: 'Yüksek stres altında ses titrer veya hızlanır. Bu mod, sakin ton ve kontrollü cümle kurmayı pekiştirir.',
      steps: [
        'Ekrandaki cümleyi yüksek sesle okuyun — bağırmadan.',
        'Her kelimeyi tamamlayın, yarım bırakmayın.',
        'Cümle sonunda kısa bir duraklama yapın.',
        'Bir sonraki cümleye geçmeden nefes alın.',
      ],
      tip: 'Ayna karşısında veya kulaklık takarak kendi sesinizi dinleyin.',
    },
  },
  {
    id: 'stutter_release',
    label: 'Konuşma Gevşemesi',
    subtitle: 'Kekeme & çene gerginliği',
    icon: 'body-outline',
    duration: 180,
    intro: {
      title: 'Konuşma Gevşemesi',
      summary: '“Gevşeme” modu, kekeme ve konuşma bloklarında çene, boğaz ve dil kaslarını gevşetmek içindir. Takılma anında panik yerine yavaşlama ve devam etme refleksi geliştirir.',
      steps: [
        'Çene kaslarınızı bilinçli olarak gevşetin — dişlerinizi sıkmayın.',
        'İlk heceyi yavaş ve yumuşak başlatın, sonra hızlanın.',
        'Takılırsanız durun, nefes alın, aynı kelimeyi tekrar deneyin.',
        'Ekrandaki kısa cümleleri fısıltıdan normal sese doğru söyleyin.',
        'Kendinizi zorlamayın; yavaş ilerlemek hedefin parçasıdır.',
      ],
      tip: 'Bu mod telaffuz testi değildir — kas gevşetme ve akış antrenmanıdır.',
    },
  },
  {
    id: 'confidence_warmup',
    label: 'Özgüven Isınması',
    subtitle: 'Konuşma öncesi hazırlık',
    icon: 'sunny-outline',
    duration: 120,
    intro: {
      title: 'Özgüven Isınması',
      summary: 'Toplantı, sunum veya simülasyon öncesi zihinsel hazırlık. Olumlu self-talk ile sesinizi kullanmaya cesaret edersiniz.',
      steps: [
        'Derin bir nefes alın ve omuzlarınızı indirin.',
        'Ekrandaki cümleleri kendinize söylüyormuş gibi okuyun.',
        'Sesinizin duyulabilir ve değerli olduğunu hatırlayın.',
        'Son cümleden sonra bir kez daha nefes alıp gülümseyin.',
      ],
      tip: 'Pratik veya simülasyon oturumundan 2–3 dakika önce idealdir.',
    },
  },
];

const PHRASES: Record<RelaxMode, string[]> = {
  calm_speech: [
    'Her kelimeyi sakin ve net söylüyorum.',
    'Nefesim düzenli, sesim kontrollü.',
    'Acele etmeden konuşuyorum.',
  ],
  stutter_release: [
    'Çenemi gevşetiyorum. Yavaş başlıyorum.',
    'Takılırsam duruyorum, nefes alıyorum, devam ediyorum.',
    'Her heceyi yumuşak ve sakin söylüyorum.',
  ],
  confidence_warmup: [
    'Sesim güçlü ve duyulabilir.',
    'Konuşmam değerli.',
    'Bugün kendimi ifade edeceğim.',
  ],
  breathing: [],
  pacing: [],
};

type ScreenPhase = 'list' | 'brief' | 'session';

export default function RelaxationScreen() {
  const theme = useAdultTheme();
  const [phase, setPhase] = useState<ScreenPhase>('list');
  const [pendingMode, setPendingMode] = useState<RelaxMode | null>(null);
  const [activeMode, setActiveMode] = useState<RelaxMode | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phraseRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pendingConfig = pendingMode ? MODES.find((m) => m.id === pendingMode) : null;
  const activeConfig = activeMode ? MODES.find((m) => m.id === activeMode) : null;

  const stopSession = (showAlert = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (phraseRef.current) clearInterval(phraseRef.current);
    timerRef.current = null;
    phraseRef.current = null;
    setActiveMode(null);
    setSecondsLeft(0);
    setPhase('list');
    if (showAlert) {
      Alert.alert('Tamamlandı', 'Seans bitti. Harika iş çıkardınız.');
    }
  };

  const startSession = (mode: RelaxMode) => {
    const config = MODES.find((m) => m.id === mode)!;
    setPendingMode(null);
    setActiveMode(mode);
    setSecondsLeft(config.duration);
    setPhraseIndex(0);
    setPhase('session');

    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);

    const phrases = PHRASES[mode];
    if (phrases.length > 0) {
      phraseRef.current = setInterval(() => {
        setPhraseIndex((i) => {
          const next = (i + 1) % phrases.length;
          void speak(phrases[next], { rate: 0.75 });
          return next;
        });
      }, 8000);
    }
  };

  useEffect(() => {
    if (phase === 'session' && secondsLeft === 0 && activeMode) {
      stopSession(true);
    }
  }, [phase, secondsLeft, activeMode]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (phraseRef.current) clearInterval(phraseRef.current);
  }, []);

  const activePhrases = activeMode ? PHRASES[activeMode] : null;

  if (phase === 'brief' && pendingConfig) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <LinearGradient colors={theme.gradientSoft} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }}
            showsVerticalScrollIndicator={false}
          >
            <Pressable
              onPress={() => { setPendingMode(null); setPhase('list'); }}
              hitSlop={12}
              style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SP.lg, minHeight: MIN_TOUCH }}
            >
              <Ionicons name="chevron-back" size={22} color={theme.text} />
              <AdultText variant="bodyMedium" style={{ marginLeft: SP.xs }}>Geri</AdultText>
            </Pressable>

            <View style={{
              width: 56, height: 56, borderRadius: RADIUS.lg,
              backgroundColor: theme.primaryMuted,
              alignItems: 'center', justifyContent: 'center', marginBottom: SP.md,
            }}>
              <Ionicons name={pendingConfig.icon} size={28} color={theme.primary} />
            </View>

            <AdultText variant="h1">{pendingConfig.intro.title}</AdultText>
            <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs, marginBottom: SP.md }}>
              {Math.round(pendingConfig.duration / 60)} dakika · {pendingConfig.subtitle}
            </AdultText>

            <AdultCard elevated style={{ marginBottom: SP.md }}>
              <AdultText variant="body" color="secondary" style={{ lineHeight: 24 }}>
                {pendingConfig.intro.summary}
              </AdultText>
            </AdultCard>

            <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>NASIL YAPILIR</AdultText>
            <AdultCard style={{ marginBottom: SP.md }}>
              {pendingConfig.intro.steps.map((step, i) => (
                <View key={step} style={{ flexDirection: 'row', marginBottom: i < pendingConfig.intro.steps.length - 1 ? SP.sm : 0 }}>
                  <View style={{
                    width: 24, height: 24, borderRadius: 12,
                    backgroundColor: theme.primaryMuted,
                    alignItems: 'center', justifyContent: 'center', marginRight: SP.sm, marginTop: 2,
                  }}>
                    <AdultText variant="caption" color="primary" style={{ fontWeight: '700' }}>{i + 1}</AdultText>
                  </View>
                  <AdultText variant="body" style={{ flex: 1, lineHeight: 22 }}>{step}</AdultText>
                </View>
              ))}
            </AdultCard>

            <AdultCard style={{ marginBottom: SP.lg, backgroundColor: theme.accentMuted, borderColor: theme.accent + '44' }}>
              <AdultText variant="caption" color="accent" style={{ fontWeight: '700', marginBottom: SP.xs }}>İPUCU</AdultText>
              <AdultText variant="body" style={{ lineHeight: 22 }}>{pendingConfig.intro.tip}</AdultText>
            </AdultCard>

            <AdultButton
              label="Tamam, Başla"
              onPress={() => startSession(pendingConfig.id)}
              fullWidth
            />
            <Pressable
              onPress={() => { setPendingMode(null); setPhase('list'); }}
              style={{ alignItems: 'center', marginTop: SP.md, minHeight: MIN_TOUCH, justifyContent: 'center' }}
            >
              <AdultText variant="bodyMedium" color="muted">Vazgeç</AdultText>
            </Pressable>
          </ScrollView>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (phase === 'session' && activeMode) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <LinearGradient colors={theme.gradientSoft} style={{ flex: 1 }}>
          <AmbientParticles count={10} />
          <View style={{ flex: 1 }}>
            <View style={{
              paddingHorizontal: SP.md, paddingTop: SP.md,
              flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <View>
                <AdultText variant="bodyMedium">{activeConfig?.label}</AdultText>
                <AdultText variant="caption" color="muted">{activeConfig?.subtitle}</AdultText>
              </View>
              <Pressable
                onPress={() => stopSession()}
                hitSlop={12}
                style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="close" size={24} color={theme.textMuted} />
              </Pressable>
            </View>

            {activeMode === 'breathing' && <BreathingGuide running fullscreen onStop={() => stopSession()} />}
            {activeMode === 'pacing' && <PacingVisualizer running />}

            {activePhrases && activePhrases.length > 0 && (
              <View style={{ alignItems: 'center', paddingHorizontal: SP.xl, marginTop: SP.lg }}>
                <AdultText variant="h2" style={{ textAlign: 'center', lineHeight: 32 }}>
                  {activePhrases[phraseIndex]}
                </AdultText>
                <AdultText variant="caption" color="muted" style={{ marginTop: SP.md }}>Yavaşça tekrarlayın</AdultText>
              </View>
            )}

            <View style={{ alignItems: 'center', marginTop: 'auto', paddingBottom: SP.xxl }}>
              <AdultText variant="h1" color="primary">
                {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
              </AdultText>
            </View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <LinearGradient colors={theme.gradientSoft} style={{ flex: 1 }}>
        <AmbientParticles count={6} />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: SP.md,
            paddingTop: SP.lg,
            paddingBottom: SP.xxl + SP.lg,
          }}
          showsVerticalScrollIndicator={false}
        >
          <AdultText variant="h1">Rahatlama</AdultText>
          <AdultText variant="body" color="muted" style={{ marginTop: SP.xs, marginBottom: SP.lg }}>
            Konuşma pratiği öncesi zihin ve sesinizi hazırlayın. Bir mod seçin — önce kısa bilgilendirme göreceksiniz.
          </AdultText>

          <BreathingGuide running={false} preview compact />

          <AdultText variant="label" color="muted" style={{ marginTop: SP.lg, marginBottom: SP.sm }}>MOD SEÇİN</AdultText>
          <View style={{ gap: SP.sm }}>
            {MODES.map((mode) => (
              <Pressable
                key={mode.id}
                onPress={() => { setPendingMode(mode.id); setPhase('brief'); }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  minHeight: MIN_TOUCH,
                  paddingHorizontal: SP.md,
                  paddingVertical: SP.sm + 4,
                  borderRadius: RADIUS.lg,
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <View style={{
                  width: 44, height: 44, borderRadius: RADIUS.md,
                  backgroundColor: theme.primaryMuted,
                  alignItems: 'center', justifyContent: 'center', marginRight: SP.md,
                }}>
                  <Ionicons name={mode.icon} size={22} color={theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <AdultText variant="bodyMedium">{mode.label}</AdultText>
                  <AdultText variant="caption" color="muted">{mode.subtitle}</AdultText>
                  <AdultText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                    {Math.round(mode.duration / 60)} dk
                  </AdultText>
                </View>
                <Ionicons name="information-circle-outline" size={20} color={theme.textMuted} />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
