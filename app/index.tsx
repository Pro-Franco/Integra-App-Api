import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    async function verificar() {
      const token = await AsyncStorage.getItem("token");

      if (token) {
        router.replace("/src/telas/reservas");
      } else {
        router.replace("/src/telas/telalogin");
      }
    }

    verificar();
  }, []);

  return null;
}

