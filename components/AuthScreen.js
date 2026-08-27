import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useState } from 'react';

export default function AuthScreen({
  theme,
  onLogin,
  onRegister,
}) {
  const [mode, setMode] =
    useState('login');

  const [name, setName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const submit = async () => {
    try {
      setError('');
      setLoading(true);

      if (!email.trim()) {
        throw new Error(
          'Please enter your email.'
        );
      }

      if (password.length < 8) {
        throw new Error(
          'Password must contain at least 8 characters.'
        );
      }

      if (
        mode === 'register' &&
        name.trim().length < 2
      ) {
        throw new Error(
          'Please enter your name.'
        );
      }

      if (mode === 'login') {
        await onLogin(
          email.trim(),
          password
        );
      } else {
        await onRegister(
          name.trim(),
          email.trim(),
          password
        );
      }
    } catch (err) {
      setError(
        err.message ||
        'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        theme.container,
      ]}
    >
      <View style={styles.logo}>
        <Text style={styles.logoText}>
          WEATHER
          <Text style={styles.dot}>
            .
          </Text>
        </Text>
      </View>

      <Text
        style={[
          styles.title,
          theme.text,
        ]}
      >
        {mode === 'login'
          ? 'Welcome back'
          : 'Create account'}
      </Text>

      <Text
        style={[
          styles.subtitle,
          theme.secondaryText,
        ]}
      >
        {mode === 'login'
          ? 'Sign in to sync your weather data.'
          : 'Create an account to sync your data across devices.'}
      </Text>

      {mode === 'register' && (
        <TextInput
          style={[
            styles.input,
            theme.card,
            theme.border,
            theme.text,
          ]}
          placeholder="Name"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
      )}

      <TextInput
        style={[
          styles.input,
          theme.card,
          theme.border,
          theme.text,
        ]}
        placeholder="Email"
        placeholderTextColor="#94A3B8"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={[
          styles.input,
          theme.card,
          theme.border,
          theme.text,
        ]}
        placeholder="Password"
        placeholderTextColor="#94A3B8"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={submit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator
            color="#FFFFFF"
          />
        ) : (
          <Text
            style={styles.buttonText}
          >
            {mode === 'login'
              ? 'Login'
              : 'Create account'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.switchButton}
        onPress={() => {
          setMode(
            mode === 'login'
              ? 'register'
              : 'login'
          );

          setError('');
        }}
      >
        <Text
          style={[
            styles.switchText,
            theme.secondaryText,
          ]}
        >
          {mode === 'login'
            ? "Don't have an account? "
            : 'Already have an account? '}

          <Text style={styles.blue}>
            {mode === 'login'
              ? 'Create one'
              : 'Login'}
          </Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
    justifyContent: 'center',
  },

  logo: {
    alignItems: 'center',
    marginBottom: 35,
  },

  logoText: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 3,
  },

  dot: {
    color: '#2563EB',
  },

  title: {
    fontSize: 31,
    fontWeight: '800',
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 25,
  },

  input: {
    height: 54,
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 15,
    fontSize: 15,
    marginBottom: 10,
  },

  error: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  },

  button: {
    height: 54,
    borderRadius: 15,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  switchButton: {
    alignItems: 'center',
    marginTop: 20,
  },

  switchText: {
    fontSize: 12,
  },

  blue: {
    color: '#2563EB',
    fontWeight: '700',
  },
});