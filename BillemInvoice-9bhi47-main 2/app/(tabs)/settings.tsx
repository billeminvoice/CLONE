import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/hooks/useAuth';
import { useAlert } from '@/template';
import { PLANS, PAYMENT_GATEWAYS } from '@/constants/config';
import { Colors, Spacing, Typography, Radius, Shadow } from '@/constants/theme';

function SettingsRow({ icon, label, desc, onPress, value, toggle, onToggle, chevron = true, color = Colors.primary, badge }: any) {
  return (
    <Pressable onPress={onPress} disabled={!onPress && !onToggle} style={({ pressed }) => [styles.row, pressed && onPress && styles.rowPressed]}>
      <View style={[styles.rowIcon, { backgroundColor: color + '18' }]}>
        <MaterialIcons name={icon} size={20} color={color} />
      </View>
      <View style={styles.rowInfo}>
        <Text style={styles.rowLabel}>{label}</Text>
        {desc ? <Text style={styles.rowDesc}>{desc}</Text> : null}
      </View>
      {badge ? <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View> : null}
      {toggle ? <Switch value={value} onValueChange={onToggle} trackColor={{ true: Colors.primary }} /> : null}
      {chevron && !toggle ? <MaterialIcons name="chevron-right" size={20} color={Colors.textTertiary} /> : null}
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { user, businessProfile, settings, updateSettings, signOut } = useAuth();
  const { showAlert } = useAlert();

  const plan = PLANS[user?.planId || 'free'];
  const connectedGateways = PAYMENT_GATEWAYS.length; // mock

  const handleSignOut = () => {
    showAlert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/auth/login'); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Settings</Text>

        {/* Profile card */}
        <Pressable onPress={() => router.push('/settings/business-profile')} style={styles.profileCard}>
          <LinearGradient colors={['#EFF6FF', '#FDF2F8']} style={styles.profileGrad}>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileInitials}>
                {(businessProfile?.businessName || businessProfile?.ownerName || user?.name || 'U')[0].toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{businessProfile?.businessName || businessProfile?.ownerName || user?.name}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>{plan.name} Plan</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={Colors.primary} />
          </LinearGradient>
        </Pressable>

        {/* Subscription */}
        <Section title="Subscription">
          <Pressable onPress={() => router.push('/settings/plans')} style={styles.planCard}>
            <LinearGradient colors={['#3B82F6', '#818CF8']} style={styles.planGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <View>
                <Text style={styles.planName}>{plan.name} Plan</Text>
                <Text style={styles.planPrice}>{plan.priceLabel}</Text>
              </View>
              <Pressable onPress={() => router.push('/settings/plans')} style={styles.upgradeBtn}>
                <Text style={styles.upgradeBtnText}>Upgrade</Text>
              </Pressable>
            </LinearGradient>
          </Pressable>
          <SettingsRow icon="receipt-long" label="Invoice limit" desc={plan.invoicesPerMonth === -1 ? 'Unlimited' : `${plan.invoicesPerMonth}/month`} onPress={null} chevron={false} color={Colors.success} />
          <SettingsRow icon="auto-awesome" label="AI scans" desc={plan.aiScansPerMonth === -1 ? 'Unlimited' : `${plan.aiScansPerMonth}/month (${plan.name})`} onPress={null} chevron={false} color="#8B5CF6" />
          <SettingsRow icon="percent" label="Processing fee" desc={plan.processingFee} onPress={null} chevron={false} color={Colors.warning} />
        </Section>

        {/* Business */}
        <Section title="Business">
          <SettingsRow icon="business" label="Business profile" desc="Name, logo, contact, address" onPress={() => router.push('/settings/business-profile')} color={Colors.primary} />
          <SettingsRow icon="account-balance" label="Tax & compliance" desc="Tax ID, VAT, rates" onPress={() => router.push('/settings/business-profile')} color={Colors.success} />
          <SettingsRow icon="receipt" label="Invoice defaults" desc={`Prefix, terms, currency`} onPress={() => router.push('/settings/business-profile')} color="#F59E0B" />
        </Section>

        {/* Payments */}
        <Section title="Payments & Payouts">
          <SettingsRow icon="payment" label="Payment gateways" desc={`${connectedGateways} available • Tap to configure`} onPress={() => router.push('/settings/gateways')} color="#8B5CF6" badge="Setup" />
          <SettingsRow icon="flash-on" label="Instant payouts" desc="1% fee · Arrive in minutes" toggle value={settings.instantPayoutsEnabled} onToggle={(v: boolean) => updateSettings({ instantPayoutsEnabled: v })} color={Colors.accent} />
          <SettingsRow icon="call-split" label="Split payments" desc="Auto-split between gateways" toggle value={settings.splitPaymentsEnabled} onToggle={(v: boolean) => updateSettings({ splitPaymentsEnabled: v })} color={Colors.primary} />
          <SettingsRow icon="account-balance-wallet" label="Platform fee" desc={`${settings.platformFeePercent}% per transaction`} onPress={() => router.push('/settings/gateways')} color={Colors.warning} />
        </Section>

        {/* Notifications */}
        <Section title="Notifications">
          <SettingsRow icon="email" label="Email notifications" desc="Invoice updates & reminders" toggle value={settings.emailNotifications} onToggle={(v: boolean) => updateSettings({ emailNotifications: v })} color={Colors.primary} />
          <SettingsRow icon="notifications" label="Push notifications" desc="Real-time payment alerts" toggle value={settings.pushNotifications} onToggle={(v: boolean) => updateSettings({ pushNotifications: v })} color="#8B5CF6" />
          <SettingsRow icon="schedule" label="Invoice reminders" desc="Automatically remind clients" toggle value={settings.invoiceReminders} onToggle={(v: boolean) => updateSettings({ invoiceReminders: v })} color={Colors.success} />
        </Section>

        {/* Account */}
        <Section title="Account">
          <SettingsRow icon="security" label="Change password" desc="Update your login password" onPress={() => {}} color={Colors.textSecondary} />
          <SettingsRow icon="help-outline" label="Help & support" desc="FAQs, contact us" onPress={() => {}} color={Colors.textSecondary} />
          <SettingsRow icon="privacy-tip" label="Privacy policy" onPress={() => {}} color={Colors.textSecondary} />
          <SettingsRow icon="description" label="Terms of service" onPress={() => {}} color={Colors.textSecondary} />
        </Section>

        <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
          <MaterialIcons name="logout" size={18} color={Colors.error} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>

        <Text style={styles.versionText}>Bill&apos;em Invoice v1.0.0 · Made with ❤️</Text>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.surfaceSecondary },
  pageTitle: { ...Typography.title, color: Colors.text, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.sm, includeFontPadding: false },
  profileCard: { marginHorizontal: Spacing.xl, marginBottom: Spacing.md, borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.md },
  profileGrad: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: Spacing.md },
  profileAvatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { ...Typography.heading, color: '#fff', includeFontPadding: false },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { ...Typography.subheading, color: Colors.text, includeFontPadding: false },
  profileEmail: { ...Typography.caption, color: Colors.textSecondary, includeFontPadding: false },
  planBadge: { backgroundColor: Colors.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, alignSelf: 'flex-start' },
  planBadgeText: { ...Typography.caption, color: Colors.primary, fontWeight: '600', includeFontPadding: false },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  sectionTitle: { ...Typography.label, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, includeFontPadding: false },
  sectionCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  rowPressed: { backgroundColor: Colors.surfaceTertiary },
  rowIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { ...Typography.label, color: Colors.text, includeFontPadding: false },
  rowDesc: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2, includeFontPadding: false },
  badge: { backgroundColor: Colors.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  badgeText: { ...Typography.caption, color: Colors.primary, fontWeight: '700', includeFontPadding: false },
  planCard: { overflow: 'hidden', borderRadius: Radius.md, marginBottom: 4 },
  planGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md },
  planName: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', includeFontPadding: false },
  planPrice: { ...Typography.heading, color: '#fff', includeFontPadding: false },
  upgradeBtn: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full },
  upgradeBtnText: { ...Typography.buttonSm, color: '#fff', includeFontPadding: false },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: Spacing.xl, marginVertical: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.error + '40', backgroundColor: Colors.errorLight },
  signOutText: { ...Typography.button, color: Colors.error, includeFontPadding: false },
  versionText: { ...Typography.caption, color: Colors.textTertiary, textAlign: 'center', marginBottom: 8, includeFontPadding: false },
});
