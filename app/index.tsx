import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export const options = {
  headerShown: false,
};


export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});

  // Validation function
  const validate = () => {
    let valid = true;
    let newErrors = {};

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email.";
      valid = false;
    }

    if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = () => {
    if (validate()) {
      console.log("Logged in successfully!");
      router.push("/"); // or wherever you want to redirect
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Log in to your account</Text>

        <View style={styles.form}>

          {/* Email */}
          <TextInput
            style={[styles.input, errors.email && styles.errorInput]}
            placeholder="Example@gmail.com"
            placeholderTextColor="#777"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(text) => {
              setEmail(text);
              setErrors((prev) => ({ ...prev, email: null }));
            }}
            value={email}
          />
          {errors.email && (
            <Text style={styles.errorText}>{errors.email}</Text>
          )}

          {/* Password */}
          <TextInput
            style={[styles.input, errors.password && styles.errorInput]}
            placeholder="Password"
            placeholderTextColor="#777"
            secureTextEntry
            onChangeText={(text) => {
              setPassword(text);
              setErrors((prev) => ({ ...prev, password: null }));
            }}
            value={password}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          {/* Login Button */}
          <TouchableOpacity style={styles.btn} onPress={handleLogin}>
            <Text style={styles.btnText}>Log In</Text>
          </TouchableOpacity>

          {/* Sign Up Link */}
          <Text style={styles.loginText}>
            Don't have an account?{" "}
            <Text
              style={styles.loginLink}
              onPress={() => router.push("/signup")}
            >
              Sign Up
            </Text>
          </Text>

        </View>
      </View>
    </SafeAreaView>
  );
}

// Reuse styles from your sign-up page (or copy-paste if needed)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    backgroundColor: "#f4f6ff",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },

  title: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    color: "#213b8b",
  },

  subtitle: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginBottom: 40,
  },

  form: {
    width: "100%",
  },

  input: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#d3d7ff",
  },

  btn: {
    backgroundColor: "#6b88d6",
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
  },

  loginText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 14,
    color: "#333",
  },

  loginLink: {
    color: "#6b88d6",
    fontWeight: "700",
  },

  errorInput: {
    borderColor: "#ff4d4d",
  },

  errorText: {
    color: "#ff4d4d",
    marginBottom: 12,
    marginLeft: 5,
    fontSize: 13,
  },
});
