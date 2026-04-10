import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import api, { initAuth, setAuthToken } from "../../services/api/api";

// Tela de Reservas
// - Esta tela mostra uma lista de reservas e permite cadastrar novas reservas.
// - Quando o componente monta, chamamos `initAuth()` para carregar o token salvo
//   (se houver) e garantir que o header Authorization esteja configurado.
// - `buscarReservas()` faz GET em `/reservas` e atualiza `lista` com os dados do servidor.
// - `cadastrarReserva()` envia um POST para `/reservas` com `sala` e `data`.
//   Após cadastrar, limpamos os campos e atualizamos a lista chamando `buscarReservas()`.
// - `logout()` remove o token chamando `setAuthToken(null)` e redireciona para o login.
// Dica do professor: use `console.log` para seguir o fluxo (já adicionados) e sempre
// aguarde a conclusão das operações assíncronas antes de navegar ou buscar dados.

type Reserva = {
  sala: string;
  data: string;
};

export default function Reservas() {
  const [lista, setLista] = useState<Reserva[]>([]);
  const [mensagem, setMensagem] = useState("Carregando...");
  const [sala, setSala] = useState("");
  const [data, setData] = useState("");
  const [cadastrando, setCadastrando] = useState(false);
  const router = useRouter();

  const buscarReservas = async () => {
    try {
      setMensagem("Buscando reservas...");
      console.log('[APP] buscando /reservas');
      const resposta = await api.get("/reservas");
      console.log('[APP] /reservas OK', resposta.data);
      setLista(resposta.data);
      setMensagem("");
    } catch (err) {
      console.log('[APP] buscarReservas erro', err);
      setMensagem("Erro ao buscar reservas");
    }
  };

  const logout = async () => {
    try {
      setMensagem("Encerrando sessão...");
      await setAuthToken(null);
      console.log('[APP] logout: token removido');
      router.replace("/src/telas/telalogin");
    } catch (err) {
      setMensagem("Erro ao encerrar sessão");
    }
  };

  const cadastrarReserva = async () => {
    if (!sala.trim() || !data.trim()) {
      setMensagem("Preencha sala e data para cadastrar");
      return;
    }

    try {
      setCadastrando(true);
      setMensagem("Cadastrando...");
      console.log('[APP] POST /reservas', { sala, data });
      await api.post("/reservas", { sala, data });
      setSala("");
      setData("");
      setMensagem("Reserva cadastrada");
      buscarReservas();
    } catch (err) {
      console.log('[APP] cadastrarReserva erro', err);
      setMensagem("Erro ao cadastrar reserva");
    } finally {
      setCadastrando(false);
    }
  };

  useEffect(() => {
    (async () => {
      await initAuth();
      console.log('[APP] initAuth chamado em Reservas');
      buscarReservas();
    })();
  }, []);

  return (
    <View className="flex-1 bg-white p-5">
      <Text className="mb-3 text-2xl font-bold">Reservas</Text>

      {mensagem !== "" && <Text>{mensagem}</Text>}

      {/* Formulário de cadastro */}
      <View className="mb-4">
        <TextInput
          className="mb-2 rounded-lg border border-gray-300 px-4 py-3"
          placeholder="Sala"
          value={sala}
          onChangeText={setSala}
        />

        <TextInput
          className="mb-2 rounded-lg border border-gray-300 px-4 py-3"
          placeholder="Data (ex: 2026-03-27 10:00)"
          value={data}
          onChangeText={setData}
        />

        <TouchableOpacity
          className={`rounded-lg py-3 ${cadastrando ? "bg-gray-400" : "bg-blue-500"}`}
          onPress={() => { if (!cadastrando) cadastrarReserva(); }}
        >
          <Text className="text-center text-white font-bold">
            {cadastrando ? "Cadastrando..." : "Cadastrar Reserva"}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        
        data={lista}
        keyExtractor={(item, i) => i.toString()}
        renderItem={({ item }) => (
        <View>
          <View className="border-b py-3">
            <Text>{item.sala}</Text>
            <Text>{item.data}</Text>
          </View>
        </View>
        )}
      />

      <TouchableOpacity
        className="mt-4 bg-green-500 p-3 rounded"
        onPress={buscarReservas}
      >
        <Text className="text-white text-center font-bold">
          Atualizar
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="mt-2 bg-red-500 p-3 rounded"
        onPress={logout}
      >
        <Text className="text-white text-center font-bold">
          Sair
        </Text>
      </TouchableOpacity>
    </View>
  );
}