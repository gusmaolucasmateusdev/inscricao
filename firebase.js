// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { 
    getDatabase 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";


// Configuração do Firebase

const firebaseConfig = {

  apiKey: "AIzaSyDJh8WcO8p_JLQQ7UKHTM9ONccEIf2K6tk",

  authDomain: "corrida-inscricao.firebaseapp.com",

  databaseURL: "https://corrida-inscricao-default-rtdb.firebaseio.com",

  projectId: "corrida-inscricao",

  storageBucket: "corrida-inscricao.firebasestorage.app",

  messagingSenderId: "63232560266",

  appId: "1:63232560266:web:2dbb29be17b3b1976d7173"

};


// Inicializa Firebase

const app = initializeApp(firebaseConfig);


// Conecta ao Realtime Database

const database = getDatabase(app);


// Exporta para usar no script.js

export { database };