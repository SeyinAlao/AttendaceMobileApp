import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";

export default function SignUp() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});

  // -------------------------
  // VALIDATION FUNCTION
  
  const validate = () => {
    let valid = true;
    let newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required.";
      valid = false;
    }

    // Simple email validation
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

  const handleSignUp = () => {
    if (validate()) {
      console.log("Account created successfully!");
      router.push("/");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Your Account</Text>
        <Text style={styles.subtitle}>Sign up to get started</Text>

        <View style={styles.form}>

          {/* Full Name */}
          <TextInput
            style={[styles.input, errors.fullName && styles.errorInput]}
            placeholder="Full Name"
            placeholderTextColor="#777"
            onChangeText={(text) => {
              setFullName(text);
              setErrors((prev) => ({ ...prev, fullName: null }));
            }}
            value={fullName}
          />
          {errors.fullName && (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          )}

          {/* Email */}
          <TextInput
            style={[styles.input, errors.email && styles.errorInput]}
            placeholder="Email Address"
            placeholderTextColor="#777"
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

          {/* Sign Up Button */}
          <TouchableOpacity style={styles.btn} onPress={handleSignUp}>
            <Text style={styles.btnText}>Sign Up</Text>
          </TouchableOpacity>

          {/* Log In */}
          <Text style={styles.loginText}>
            Already have an account?{" "}
            <Text
              style={styles.loginLink}
              onPress={() => router.push("/")}
            >
              Log In
            </Text>
          </Text>

        </View>
      </View>
    </SafeAreaView>
  );
}

// ----------------------------------
// STYLES (Responsive + Clean)
// ----------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    backgroundColor: "#f4f6ff",
    justifyContent: "center",
    alignItems: "center", // centers content on wide screens
  },

  card: {
    width: "100%",
    maxWidth: 400, // 👈 prevents stretching on PC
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

  // ---------- VALIDATION STYLES ----------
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