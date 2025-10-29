import express from "express";
import cors from "cors";
import axios from "axios";


const app = express();
const port = 3000;


app.use(cors());
app.use(express.json());

type LD = {
    id: number,
    filmName: string,
    rotationType: "CAV"| "CLV",
    region: string,
    lengthMinutes: number,
    videoFormat: "NTSC" | "PAL"
}

let ld : LD [] =[
    { id: 1,
    filmName: "EJ1",
    rotationType: "CAV",
    region: "EEUU",
    lengthMinutes: 23,
    videoFormat: "NTSC"   
    },
    { id: 2,
    filmName: "EJ2",
    rotationType: "CLV",
    region: "España",
    lengthMinutes: 40,
    videoFormat: "PAL"
    },
];

app.get("/", (_req, res) => {
 res.json({
   message: "Ey, estás conectado"
 });
});

app.get("/ld", (_req, res) => {
 res.json(ld);
});

// Busca un LD por su id
// Si lo encuentra --> lo muestra y sino salta error 404
app.get("/ld/:id", (req, res) => {
  try {
    const idParams = req.params.id;
    const realId = Number(idParams);
    const buscado = ld.find((elem) => elem.id === realId);

    if (buscado) {
      res.json(buscado);
    } else {
      res.status(404).json({
        message: "LD no encontrado",
      });
    }
  } catch (error) {
    console.error("Error en GET /ld/:id:", error); // mostramos el error en consola
    res.status(500).json({
         message: "Error interno del servidor" 
    }); // error interno si algo falla
  }
});


// POST -- añadir LD al array de lds
app.post("/ld", (req, res) => {
  try {
    // El id se puede generar sumando 1 al último.
    const lastID = ld.at(-1)?.id;
    const newID = lastID ? lastID + 1 : 0;

    const newFIlName = req.body.filmName;
    const newRotationType = req.body.rotationType;
    const newRegion = req.body.region;
    const newLengthMinutes = req.body.lengthMinutes;
    const newVIdeoFormat = req.body.videoFormat;

    const newLD: LD = {
      id: newID,
      filmName: newFIlName,
      rotationType: newRotationType,
      region: newRegion,
      lengthMinutes: newLengthMinutes,
      videoFormat: newVIdeoFormat
    };

    
    if (
      newFIlName &&
      newRotationType &&
      typeof newFIlName === "string" &&
      typeof newRotationType === "string" &&
      typeof newRegion === "string" &&
      typeof newLengthMinutes === "number" &&
      typeof newVIdeoFormat === "string"
    ) {
      ld.push(newLD);
      res.status(201).json(newLD);
    } else {
      res.status(400).send("Cuerpo Wrong body for LD creation solicitud incorrecto para creación");
    }

  } catch (error) {
    console.error("Error en POST /ld:", error); // mostramos el error en consola
    res.status(500).json({ 
        message: "Error interno del servidor" 
    }); // error interno general
  }
});



//PUT --> actualizar 
app.put("/ld/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    const existe = ld.some((elem) => elem.id === id); // comprobamos si existe ese id

    if (!existe) {
      return res.status(404).json({ message: "LD no encontrado" }); // si no existe devolvemos error
    }

    const newFIlName = req.body.filmName;
    const newRotationType = req.body.rotationType;
    const newRegion = req.body.region;
    const newLengthMinutes = req.body.lengthMinutes;
    const newVIdeoFormat = req.body.videoFormat;

    // comprobación básica de tipos (permitimos campos opcionales)
    if (
      (newFIlName && typeof newFIlName !== "string") ||
      (newRotationType && typeof newRotationType !== "string") ||
      (newRegion && typeof newRegion !== "string") ||
      (newLengthMinutes && typeof newLengthMinutes !== "number") ||
      (newVIdeoFormat && typeof newVIdeoFormat !== "string")
    ) {
      return res.status(400).json({ message: "Datos inválidos en la solicitud" });
    }

    ld = ld.map((elem) => // recorremos array
      id === elem.id ? { ...elem, ...req.body } : elem
    );

    const actualizado = ld.find((elem) => elem.id === id); // reemplaza
    res.status(200).json(actualizado); // lo devolvemos actualizado

  } catch (error) {
    console.error("Error en PUT /ld/:id:", error); // mostramos el error en consola
    res.status(500).json({
         message: "Error interno del servidor" 
    }); // error general
  }
});


// DELETE --> borrar
app.delete("/ld/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    const existe = ld.some((elem) => elem.id === id);

    if (!existe) {
      return res.status(404).json({ message: "LD no encontrado" });
    }

    ld = ld.filter((elem) => elem.id !== id);
    res.status(200).json({ message: "LD eliminado" });

  } catch (error) {
    console.error("Error en DELETE /ld/:id:", error);
    res.status(500).json({ 
        message: "Error interno del servidor" 
    });
  }
});


async function testApi() {
 const baseURL = "http://localhost:3000";

 try {
   // Los LDS
   const respuestaGet = await axios.get(`${baseURL}/ld`);
   console.log("LDS iniciales:", respuestaGet.data);

   // crear LD
  const respuestaPost = await axios.post(`${baseURL}/ld`, {
    filmName: "Nuevo LD",
    rotationType: "CLV",
    region: "Italia",
    lengthMinutes: 14,
    videoFormat: "PAL"
  });

   console.log("Nuevo LD creado:", respuestaPost.data);

   const respuestaGet2 = await axios.get(`${baseURL}/ld`);
   console.log("LDS después del POST:", respuestaGet2.data);

   // modificar LD
   await axios.put(`${baseURL}/ld/${respuestaPost.data.id}`, {
    region: "EEUU",
    lengthMinutes: 60,
   });

   console.log(`LD con id ${respuestaPost.data.id} modificado.`);

   //obtener el LD actualizado
   const respuestaModificada = await axios.get(`${baseURL}/ld/${respuestaPost.data.id}`);
   //mostramos el LD actualizado
   console.log("LD actualizado:", respuestaModificada.data);

   // borrar LD
   await axios.delete(`${baseURL}/ld/${respuestaPost.data.id}`);
   console.log(`LD con id ${respuestaPost.data.id} eliminado.`);

   // pedir LDS final
   const respuestaGetFinal = await axios.get(`${baseURL}/ld`);
   console.log("LDS finales:", respuestaGetFinal.data);


 } catch (error) {
   console.log("Error en testApi:", error);
 }
}


// Escuchar el puerto y ejecutar testApi después de 1 segundo
app.listen(port, () => {
  console.log(`Servidor en http://localhost:${port}`);
  
  //esperar 1s
  setTimeout(() => {
    testApi();
  }, 1000);
});


