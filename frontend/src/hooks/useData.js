import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { mostrarAlerta } from "../services/alertas.js";
import { getErrorMessage } from "../utils/formatters.js";

function useData(path) {
    const [data, setData] = useState([]),
        [loading, setLoading] = useState(true),
        [refresh, setRefresh] = useState(0)
    ;

    const reload = () => setRefresh((contadorActual) => contadorActual + 1);

    useEffect(() => {
        let on = true;
        setLoading(true);

        api.get(path)
            .then((respuesta) => {
                if (on) setData(Array.isArray(respuesta) ? respuesta : []);
            })
            .catch((error) => {
                if (on) mostrarAlerta(getErrorMessage(error), "error");
            })
            .finally(() => {
                if (on) setLoading(false);
            });

        return () => {
            on = false;
        };

    }, [path, refresh]);
    return { data, loading, reload };
}
export default useData;