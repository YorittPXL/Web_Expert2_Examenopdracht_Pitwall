// UI-test voor de belangrijke gebruikersflow: inloggen
// We renderen het echte LoginScreen en simuleren wat een gebruiker doet:
// velden invullen en op de knop drukken. Daarna controleren we het gedrag.

import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LoginScreen from '../app/(auth)/login';
import { PitWallContext } from '../providers/PitWallContext';

// Mock de router zodat router.replace/push geen echte navigatie doen
const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

// Spy op Alert zodat we foutmeldingen kunnen controleren
jest.spyOn(Alert, 'alert');

// Hulpfunctie: render het LoginScreen met een nep-context
function renderLogin(handleLogin: jest.Mock) {
  // We geven alleen de waarden mee die het LoginScreen gebruikt
  const contextValue = { handleLogin } as any;
  return render(
    <PitWallContext.Provider value={contextValue}>
      <LoginScreen />
    </PitWallContext.Provider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('LoginScreen - UI flow', () => {
  test('toont de titel en de invoervelden', () => {
    const { getAllByText, getByPlaceholderText } = renderLogin(jest.fn());

    // "Log In" komt twee keer voor: als formuliertitel en als knoptekst
    expect(getAllByText('Log In').length).toBeGreaterThan(0);
    expect(getByPlaceholderText('Enter your username')).toBeTruthy();
    expect(getByPlaceholderText('Enter your password')).toBeTruthy();
  });

  test('toont een foutmelding als de velden leeg zijn', () => {
    const handleLogin = jest.fn();
    const { getByTestId } = renderLogin(handleLogin);

    // Direct op de knop drukken zonder iets in te vullen
    fireEvent.press(getByTestId('login-button'));

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter your username.');
    // De login-functie mag NIET aangeroepen zijn
    expect(handleLogin).not.toHaveBeenCalled();
  });

  test('toont een fout als het wachtwoord leeg is', () => {
    const handleLogin = jest.fn();
    const { getByTestId, getByPlaceholderText } = renderLogin(handleLogin);

    fireEvent.changeText(getByPlaceholderText('Enter your username'), 'yorit');
    fireEvent.press(getByTestId('login-button'));

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter your password.');
    expect(handleLogin).not.toHaveBeenCalled();
  });

  test('roept handleLogin aan en navigeert bij geldige gegevens', async () => {
    // handleLogin geeft true terug = succesvolle login
    const handleLogin = jest.fn().mockResolvedValue(true);
    const { getByTestId, getByPlaceholderText } = renderLogin(handleLogin);

    fireEvent.changeText(getByPlaceholderText('Enter your username'), 'yorit');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'geheim123');
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(handleLogin).toHaveBeenCalledWith('yorit', 'geheim123');
      // Na succes moet er naar de sessions-tab genavigeerd worden
      expect(mockReplace).toHaveBeenCalledWith('/(drawer)/(tabs)/sessions');
    });
  });

  test('toont "Login Failed" bij verkeerde gegevens', async () => {
    // handleLogin geeft false terug = mislukte login
    const handleLogin = jest.fn().mockResolvedValue(false);
    const { getByTestId, getByPlaceholderText } = renderLogin(handleLogin);

    fireEvent.changeText(getByPlaceholderText('Enter your username'), 'yorit');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'foutpw');
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Login Failed', 'Invalid username or password.');
      // Er mag NIET genavigeerd worden bij een mislukte login
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });
});
