import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { sendOTP, verifyOTP } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

export default function LoginScreen() {
  const router = useRouter();
  const setUser = useAuthStore(state => state.setUser);
  const [phone, setPhone] = useState('');
  const [otp, setOTP] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'phone' | 'register' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    try {
      console.log('Sending OTP to:', phone);
      const response = await sendOTP(phone);
      console.log('OTP Response:', response);
      
      setGeneratedOTP(response.otp);
      setIsNewUser(response.is_new_user || false);
      
      if (response.is_new_user) {
        // New user - show registration form
        console.log('New user detected, showing registration');
        Alert.alert('Welcome!', 'Please complete your registration');
        setStep('register');
      } else {
        // Existing user - show OTP verification
        console.log('Existing user, showing OTP screen');
        Alert.alert('OTP Sent', `Your OTP is: ${response.otp}`);
        setStep('otp');
      }
    } catch (error: any) {
      console.error('OTP Send Error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to send OTP';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      console.log('Verifying OTP for phone:', phone);
      const response = await verifyOTP(phone, otp);
      console.log('Verification successful:', response);
      
      await setUser(response.user);
      console.log('User set, navigating to home...');
      
      setTimeout(() => {
        router.replace('/(tabs)/home');
      }, 100);
    } catch (error: any) {
      console.error('OTP Verification Error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Invalid OTP';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      console.log('Registering new user:', { phone, name, email });
      const response = await verifyOTP(phone, otp, name, email);
      console.log('Registration successful:', response);
      
      await setUser(response.user);
      Alert.alert('Success', 'Account created successfully!');
      console.log('User set, navigating to home...');
      
      setTimeout(() => {
        router.replace('/(tabs)/home');
      }, 100);
    } catch (error: any) {
      console.error('Registration Error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Registration failed';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="cart" size={64} color="#2e7d32" />
          <Text style={styles.title}>Sasta Bazar</Text>
          <Text style={styles.subtitle}>Fresh Groceries at Your Doorstep</Text>
        </View>

        {step === 'phone' ? (
          <View style={styles.form}>
            <Text style={styles.label}>Enter Phone Number</Text>
            <View style={styles.phoneInput}>
              <Text style={styles.prefix}>+91</Text>
              <TextInput
                style={styles.input}
                placeholder="10-digit mobile number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSendOTP}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Continue</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : step === 'register' ? (
          <View style={styles.form}>
            <Text style={styles.label}>Create Your Account</Text>
            <Text style={styles.hint}>Complete your registration for +91 {phone}</Text>
            
            {generatedOTP && (
              <View style={styles.otpDisplay}>
                <Text style={styles.otpLabel}>Your OTP:</Text>
                <Text style={styles.otpValue}>{generatedOTP}</Text>
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Enter OTP"
              value={otp}
              onChangeText={setOTP}
              keyboardType="number-pad"
              maxLength={6}
            />

            <TextInput
              style={styles.input}
              placeholder="Your Full Name *"
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={styles.input}
              placeholder="Email (Optional)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => {
                setStep('phone');
                setOTP('');
                setName('');
                setEmail('');
                setGeneratedOTP('');
              }}
            >
              <Text style={styles.changeButtonText}>Change Phone Number</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.label}>Enter OTP</Text>
            <Text style={styles.hint}>Sent to +91 {phone}</Text>
            
            {generatedOTP && (
              <View style={styles.otpDisplay}>
                <Text style={styles.otpLabel}>Your OTP:</Text>
                <Text style={styles.otpValue}>{generatedOTP}</Text>
              </View>
            )}
            
            <TextInput
              style={styles.input}
              placeholder="6-digit OTP"
              value={otp}
              onChangeText={setOTP}
              keyboardType="number-pad"
              maxLength={6}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleVerifyOTP}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Verify & Continue</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => {
                setStep('phone');
                setOTP('');
                setGeneratedOTP('');
              }}
            >
              <Text style={styles.changeButtonText}>Change Phone Number</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  phoneInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  prefix: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 56,
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#2e7d32',
    borderRadius: 12,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  changeButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  changeButtonText: {
    color: '#2e7d32',
    fontSize: 14,
  },
  otpDisplay: {
    backgroundColor: '#f1f8f4',
    borderWidth: 2,
    borderColor: '#2e7d32',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  otpLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  otpValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2e7d32',
    letterSpacing: 4,
  },
});
