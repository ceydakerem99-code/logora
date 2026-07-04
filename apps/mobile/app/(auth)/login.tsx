import { useState } from 'react';
import {
  View, Text, TextInput, Pressable, SafeAreaView, Alert,
  ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { navigateAfterAuth } from '../../lib/navigation';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, signInWithProvider, fetchProfile, refreshTherapistStatus } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Hata', 'E-posta ve şifre gerekli.');
      return;
    }

    setIsLoading(true);
    try {
      await signIn(email.trim(), password);
      const route = await navigateAfterAuth(fetchProfile, useAuthStore.getState, refreshTherapistStatus);
      const { needsRoleSelection } = useAuthStore.getState();
      router.replace(needsRoleSelection ? '/(auth)/oauth-role-select' : route as any);
    } catch (error: any) {
      Alert.alert('Giriş Başarısız', error.message || 'E-posta veya şifre hatalı.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    try {
      await signInWithProvider(provider);
    } catch (e: any) {
      Alert.alert('OAuth Hatası', e.message ?? 'Giriş tamamlanamadı.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.logo}>LOGORA</Text>
            <Text style={styles.greeting}>Tekrar hoş geldin! 👋</Text>
            <Text style={styles.subtitle}>Hesabınıza giriş yapın.</Text>
          </View>

          <View style={styles.oauthRow}>
            <Pressable onPress={() => handleOAuth('google')} style={styles.oauthBtn}>
              <Ionicons name="logo-google" size={20} color="#4285F4" />
              <Text style={styles.oauthText}>Google</Text>
            </Pressable>
            <Pressable onPress={() => handleOAuth('apple')} style={styles.oauthBtn}>
              <Ionicons name="logo-apple" size={20} color="#000" />
              <Text style={styles.oauthText}>Apple</Text>
            </Pressable>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>veya e-posta ile</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>E-posta</Text>
              <TextInput value={email} onChangeText={setEmail} placeholder="ornek@mail.com" placeholderTextColor="#9CA3AF" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Şifre</Text>
              <View style={styles.passwordContainer}>
                <TextInput value={password} onChangeText={setPassword} placeholder="••••••" placeholderTextColor="#9CA3AF" style={styles.passwordInput} secureTextEntry={!showPassword} autoCapitalize="none" />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton} hitSlop={8}>
                  <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={22} color="#9CA3AF" />
                </Pressable>
              </View>
            </View>
            <Pressable onPress={() => router.push('/(auth)/forgot-password')} style={styles.forgotLink}>
              <Text style={styles.forgotText}>Şifremi unuttum</Text>
            </Pressable>
          </View>

          <Pressable onPress={handleLogin} disabled={isLoading} style={[styles.loginBtn, isLoading && styles.loginBtnLoading]}>
            {isLoading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.loginBtnText}>Giriş Yap</Text>}
          </Pressable>

          <View style={styles.bottomArea}>
            <Pressable onPress={() => router.push('/(auth)/role-select')} style={styles.linkRow}>
              <Text style={styles.linkText}>Hesabın yok mu? <Text style={styles.linkBold}>Kayıt Ol</Text></Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 48 },
  header: { marginBottom: 24 },
  logo: { fontSize: 30, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#6B7280' },
  oauthRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  oauthBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  oauthText: { fontWeight: '600', color: '#374151' },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 12, color: '#9CA3AF' },
  form: { gap: 18, marginBottom: 24 },
  fieldGroup: {},
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: '#111827' },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14 },
  passwordInput: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: '#111827' },
  eyeButton: { paddingHorizontal: 14, paddingVertical: 14 },
  forgotLink: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 14, fontWeight: '500', color: '#7C3AED' },
  loginBtn: { backgroundColor: '#7C3AED', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  loginBtnLoading: { opacity: 0.7 },
  loginBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },
  bottomArea: { marginTop: 'auto', paddingBottom: 32 },
  linkRow: { alignItems: 'center' },
  linkText: { fontSize: 14, color: '#6B7280' },
  linkBold: { color: '#7C3AED', fontWeight: '600' },
});
