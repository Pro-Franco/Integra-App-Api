import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import api from "../../services/api/api";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  const fazerLogin = async () => {
    try {
      setCarregando(true);
      setMensagem("Carregando...");

      const resposta = await api.post("/auth/login", {
        email,
        senha,
      });

      // salva token
      await AsyncStorage.setItem("token", resposta.data.token);

      router.replace("/src/telas/reservas");
    } catch (erro: any) {
      setMensagem(erro?.response?.data?.message || "Erro no login" );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <Text className="mb-6 text-center text-2xl font-bold text-gray-900">
        Login
      </Text>

      <TextInput
        className="mb-3 rounded-lg border border-gray-300 px-4 py-3"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        className="mb-4 rounded-lg border border-gray-300 px-4 py-3"
        placeholder="Senha"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <TouchableOpacity
        className={`rounded-lg py-3 ${
          carregando ? "bg-gray-400" : "bg-blue-500"
        }`}
        onPress={() => {  
                if (!carregando) {
                fazerLogin();
            }
        }}
      >
        <Text className="text-center text-white font-bold">
          {carregando ? "Aguarde..." : "Entrar"}
        </Text>
      </TouchableOpacity>

      {mensagem !== "" && (
        <Text className="mt-4 text-center">{mensagem}</Text>
      )}
    </View>
  );
}