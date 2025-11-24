import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
// Import Icon
import Icon from "react-native-vector-icons/Ionicons";

interface FormErrors {
  email?: string;
  password?: string;
}

export const options = {
  headerShown: false,
};

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // NEW: Visibility State
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    let valid = true;
    let newErrors: FormErrors = {};

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email.";
      valid = false;
    }

    if (!password) {
      newErrors.password = "Please enter your password.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      console.log("Logged in successfully!");
      router.replace("/dashboards");

    } catch (error: any) {
      console.error("Login Error:", error);
      let errorMessage = "Invalid email or password.";

      // Handle Errors nicely
      if (
        error.code === "auth/invalid-credential" || 
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        // Set inline error for password
        setErrors((prev) => ({ ...prev, password: "Incorrect password or email" }));
        errorMessage = "Incorrect email or password.";
      } else if (error.code === "auth/invalid-email") {
        setErrors((prev) => ({ ...prev, email: "Invalid email address" }));
      }

      Alert.alert("Login Failed", errorMessage);
    } finally {
      setLoading(false);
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
            style={[styles.input, errors.email && styles.errorBorder]}
            placeholder="Example@gmail.com"
            placeholderTextColor="#777"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(text) => {
              setEmail(text);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            value={email}
            editable={!loading}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          {/* Password with Eye Icon */}
          <View style={[styles.passwordContainer, errors.password && styles.errorBorder]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              placeholderTextColor="#777"
              secureTextEntry={!isPasswordVisible} // Toggle
              onChangeText={(text) => {
                setPassword(text);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              value={password}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
              <Icon 
                 name={isPasswordVisible ? "eye-off" : "eye"} 
                 size={22} 
                 color="#777" 
              />
            </TouchableOpacity>
          </View>
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Log In</Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Link */}
          <Text style={styles.loginText}>
            Don&apos;t have an account?{" "}
            <Text
              style={styles.loginLink}
              onPress={() => router.replace("/signup")}
              disabled={loading}
            >
              Sign Up
            </Text>
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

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
  // Normal Inputs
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
  // Password Container (wraps input + icon)
  passwordContainer: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#d3d7ff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  // Inner Password Input
  passwordInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: "#000",
  },
  btn: {
    backgroundColor: "#6b88d6",
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnDisabled: {
    backgroundColor: "#a0b3e3",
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
  errorBorder: {
    borderColor: "#ff4d4d",
  },
  errorText: {
    color: "#ff4d4d",
    marginBottom: 12,
    marginLeft: 5,
    fontSize: 13,
  },
});