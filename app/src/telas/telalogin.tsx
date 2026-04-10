import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import api, { setAuthToken } from "../../services/api/api";

// Tela de Login
// - Esta tela captura `email` e `senha` do usuário.
// - Ao pressionar 'Entrar' chamamos `fazerLogin()` que faz uma requisição POST para `/auth/login`.
// - Se o backend responder com um token, usamos `setAuthToken(token)` para salvar localmente
//   e configurar o header `Authorization` nas próximas requisições.
// - Depois de salvar o token, navegamos para a tela de `Reservas`.
// Observação: sempre aguardamos `setAuthToken` (com `await`) antes de seguir, para evitar
// que a próxima requisição ocorra sem o header de autenticação.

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

      console.log('[APP] login resposta', resposta.data);
      // salva token usando helper simples e aguarda a gravação
      await setAuthToken(resposta.data.token);
      console.log('[APP] token salvo');

      // navegar só depois do token salvo
      router.replace("/src/telas/reservas");
    } catch (erro: any) {
      const msg = erro?.response?.data?.erro || erro?.response?.data?.message || erro?.message || "Erro no login";
      console.log('[APP] login erro', msg, erro);
      setMensagem(msg);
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
