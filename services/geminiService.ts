
import { GoogleGenAI, Type } from "@google/genai";
import type { Activity, UserProfile, SessionActivityRecord } from '../types';
import { SyllabicLevel, ActivityType, LevelId, Difficulty } from '../types';

let genAIInstance: GoogleGenAI | null = null;

const getGenAI = () => {
    if (!genAIInstance) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing");
        }
        genAIInstance = new GoogleGenAI({ apiKey });
    }
    return genAIInstance;
};

const activitySchema = {
    type: Type.OBJECT,
    properties: {
        type: { type: Type.STRING },
        instruction: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctAnswer: { type: Type.STRING },
        word: { type: Type.STRING },
        fullWord: { type: Type.STRING },
        missingLetters: { type: Type.ARRAY, items: { type: Type.STRING } },
        syllables: { type: Type.ARRAY, items: { type: Type.STRING } },
        emoji: { type: Type.STRING }
    },
    required: ["type", "instruction", "correctAnswer", "word"],
};

export const checkConnection = async (): Promise<boolean> => {
    // Client-side direct connection check doesn't really apply to a library, 
    // but we can check if the API key is present
    return !!process.env.GEMINI_API_KEY;
};

// ... lines 39-43
export const generateImage = async (prompt: string): Promise<string> => {
  // We make the prompt more specific for semantic matching
  const semanticPrompt = `A high-quality, simple, colorful cartoon illustration of: ${prompt}. Clean background.`;
  return `https://loremflickr.com/600/600/${encodeURIComponent(semanticPrompt)},illustration/all`;
};
// ...


const FALLBACK_ACTIVITIES: Record<Difficulty, Activity[]> = {
    [Difficulty.EASY]: [
        { id: 'f1', type: ActivityType.CHOOSE_WORD, instruction: '¿Qué animal es este?', options: ['Pato', 'Gato', 'Perro', 'Oso'], correctAnswer: 'Pato', word: 'Pato', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/duck,cartoon/all' },
        { id: 'f2', type: ActivityType.SAY_NAME, instruction: '¿Cómo se llama esta fruta?', correctAnswer: 'Manzana', word: 'Manzana', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/apple,cartoon/all' },
        { id: 'f3', type: ActivityType.CHOOSE_WORD, instruction: '¿Cuál es el color del sol?', options: ['Amarillo', 'Azul', 'Rojo', 'Verde'], correctAnswer: 'Amarillo', word: 'Amarillo', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/sun,cartoon/all' },
        { id: 'f4', type: ActivityType.SAY_NAME, instruction: '¿Qué medio de transporte es?', correctAnswer: 'Carro', word: 'Carro', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/car,cartoon/all' },
        { id: 'f5', type: ActivityType.FIND_OPTION, instruction: 'Señala el animal que vive en el agua.', options: ['Pez', 'Perro', 'Gato', 'Ratón'], correctAnswer: 'Pez', word: 'Pez', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/fish,cartoon/all' },
        { id: 'f6', type: ActivityType.SAY_NAME, instruction: '¿Cómo se llaman estos objetos para los pies?', correctAnswer: 'Zapatos', word: 'Zapatos', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/shoes,cartoon/all' },
        { id: 'f7', type: ActivityType.CHOOSE_WORD, instruction: '¿Qué mueble es este?', options: ['Mesa', 'Cama', 'Silla', 'Armario'], correctAnswer: 'Mesa', word: 'Mesa', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/table,cartoon/all' },
        { id: 'f8', type: ActivityType.SAY_NAME, instruction: '¿Qué animal hace "guau guau"?', correctAnswer: 'Perro', word: 'Perro', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/dog,cartoon/all' },
        { id: 'f9', type: ActivityType.FIND_OPTION, instruction: '¿Cuál de estos es un juguete?', options: ['Pelota', 'Cuchara', 'Lápiz', 'Vaso'], correctAnswer: 'Pelota', word: 'Pelota', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/ball,cartoon/all' },
        { id: 'f10', type: ActivityType.SAY_NAME, instruction: '¿Qué es esto que tiene hojas verdes?', correctAnswer: 'Árbol', word: 'Árbol', levelId: LevelId.EASY, imageUrl: 'https://loremflickr.com/400/400/tree,cartoon/all' }
    ],
    [Difficulty.MEDIUM]: [
        { id: 'm1', type: ActivityType.REPEAT_WORD, instruction: 'Repite la palabra: Mariposa', correctAnswer: 'Mariposa', word: 'Mariposa', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/butterfly,cartoon/all' },
        { id: 'm2', type: ActivityType.REPEAT_SYLLABLES, instruction: 'Vamos a decir esta palabra por trocitos.', correctAnswer: 'ca-sa', word: 'Casa', syllables: ['ca', 'sa'], levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/house,cartoon/all' },
        { id: 'm3', type: ActivityType.LISTEN_SAY, instruction: '¿Qué objeto tiene ruedas y lleva gente?', correctAnswer: 'Bicicleta', word: 'Bicicleta', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/bicycle,cartoon/all' },
        { id: 'm4', type: ActivityType.REPEAT_WORD, instruction: 'Repite la palabra: Avión', correctAnswer: 'Avión', word: 'Avión', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/airplane,cartoon/all' },
        { id: 'm5', type: ActivityType.REPEAT_SYLLABLES, instruction: 'Divide en sílabas: Elefante', correctAnswer: 'e-le-fan-te', word: 'Elefante', syllables: ['e', 'le', 'fan', 'te'], levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/elephant,cartoon/all' },
        { id: 'm6', type: ActivityType.LISTEN_SAY, instruction: '¿Qué sube al cielo y es de color?', correctAnswer: 'Globo', word: 'Globo', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/balloon,cartoon/all' },
        { id: 'm7', type: ActivityType.REPEAT_WORD, instruction: 'Repite la palabra: Banana', correctAnswer: 'Banana', word: 'Banana', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/banana,cartoon/all' },
        { id: 'm8', type: ActivityType.REPEAT_SYLLABLES, instruction: 'Divide en sílabas: Estrella', correctAnswer: 'es-tre-lla', word: 'Estrella', syllables: ['es', 'tre', 'lla'], levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/star,cartoon/all' },
        { id: 'm9', type: ActivityType.LISTEN_SAY, instruction: '¿Qué animal tiene una trompa larga?', correctAnswer: 'Elefante', word: 'Elefante', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/elephant,cartoon/all' },
        { id: 'm10', type: ActivityType.REPEAT_WORD, instruction: 'Repite la palabra: Nube', correctAnswer: 'Nube', word: 'Nube', levelId: LevelId.MEDIUM, imageUrl: 'https://loremflickr.com/400/400/cloud,cartoon/all' }
    ],
    [Difficulty.HARD]: [
        { id: 'h1', type: ActivityType.COMPLETE_WORD, instruction: 'Completa la palabra: ma-_-sa', correctAnswer: 'ripo', word: 'ma-po-sa', fullWord: 'mariposa', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/butterfly,cartoon/all' },
        { id: 'h2', type: ActivityType.MISSING_LETTER, instruction: '¿Qué letra falta en pe_ro?', options: ['r', 'l', 's'], correctAnswer: 'r', word: 'pe_ro', fullWord: 'perro', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/dog,cartoon/all' },
        { id: 'h3', type: ActivityType.BUILD_FROM_IMAGE, instruction: 'Construye la palabra: Delfín', correctAnswer: 'Delfín', word: 'Delfín', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/dolphin,cartoon/all' },
        { id: 'h4', type: ActivityType.MISSING_LETTER, instruction: '¿Qué letra falta en to_tuga?', options: ['r', 'l', 'n'], correctAnswer: 'r', word: 'to_tuga', fullWord: 'tortuga', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/turtle,cartoon/all' },
        { id: 'h5', type: ActivityType.COMPLETE_WORD, instruction: 'Completa la palabra: bici_leta', correctAnswer: 'c', word: 'bici_leta', fullWord: 'bicicleta', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/bicycle,cartoon/all' },
        { id: 'h6', type: ActivityType.BUILD_FROM_IMAGE, instruction: 'Construye la palabra: Dinosaurio', correctAnswer: 'Dinosaurio', word: 'Dinosaurio', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/dinosaur,cartoon/all' },
        { id: 'h7', type: ActivityType.MISSING_LETTER, instruction: '¿Qué letra falta en co_ete?', options: ['h', 'x', 'y'], correctAnswer: 'h', word: 'co_ete', fullWord: 'cohete', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/rocket,cartoon/all' },
        { id: 'h8', type: ActivityType.COMPLETE_WORD, instruction: 'Completa: mon_a', correctAnswer: 't', word: 'mon_a', fullWord: 'montaña', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/mountain,cartoon/all' },
        { id: 'h9', type: ActivityType.BUILD_FROM_IMAGE, instruction: 'Construye la palabra: Bosque', correctAnswer: 'Bosque', word: 'Bosque', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/forest,cartoon/all' },
        { id: 'h10', type: ActivityType.MISSING_LETTER, instruction: '¿Qué letra falta en o_éano?', options: ['c', 's', 'z'], correctAnswer: 'c', word: 'o_éano', fullWord: 'océano', levelId: LevelId.HARD, imageUrl: 'https://loremflickr.com/400/400/ocean,cartoon/all' }
    ]
};

export const generateActivity = async (difficulty: Difficulty, profile: UserProfile, sessionHistory?: SessionActivityRecord[]): Promise<Activity> => {
    const { nickname, name } = profile;
    const displayName = nickname || name;
    
    let levelId = LevelId.EASY;
    if (difficulty === Difficulty.MEDIUM) levelId = LevelId.MEDIUM;
    if (difficulty === Difficulty.HARD) levelId = LevelId.HARD;

    try {
        const easyGames = [ActivityType.CHOOSE_WORD, ActivityType.SAY_NAME, ActivityType.FIND_OPTION];
        const mediumGames = [ActivityType.REPEAT_WORD, ActivityType.LISTEN_SAY, ActivityType.REPEAT_SYLLABLES];
        const hardGames = [ActivityType.COMPLETE_WORD, ActivityType.MISSING_LETTER, ActivityType.BUILD_FROM_IMAGE];

        let activityType: ActivityType;
        let specificPrompt = '';
        let customInstruction = '';

        if (levelId === LevelId.EASY) {
            activityType = easyGames[Math.floor(Math.random() * easyGames.length)];
            if (activityType === ActivityType.CHOOSE_WORD) {
                customInstruction = `¡Hola ${displayName}! Elige la palabra correcta para la imagen.`;
                specificPrompt = "Juego: Elige la palabra correcta. Proporciona 4 opciones simples.";
            } else if (activityType === ActivityType.SAY_NAME) {
                customInstruction = `¡Hola ${displayName}! ¿Cómo se llama lo que ves en la imagen?`;
                specificPrompt = "Juego: Di el nombre de la imagen. El niño debe decir el nombre del objeto.";
            } else {
                customInstruction = `¡Hola ${displayName}! Encuentra la opción que corresponde a la imagen.`;
                specificPrompt = "Juego: Encuentra la opción correcta. Similar a elegir palabra pero con distractores fonológicos (ej: 'pato' vs 'gato').";
            }
        } else if (levelId === LevelId.MEDIUM) {
            activityType = mediumGames[Math.floor(Math.random() * mediumGames.length)];
            if (activityType === ActivityType.REPEAT_WORD) {
                customInstruction = `¡Hola ${displayName}! Escucha con atención y repite la palabra.`;
                specificPrompt = "Juego: Repite la palabra. El niño debe escuchar y repetir una palabra clara.";
            } else if (activityType === ActivityType.LISTEN_SAY) {
                customInstruction = `¡Hola ${displayName}! Escucha el sonido y dime qué es.`;
                specificPrompt = "Juego: Escucha y di. Describe un objeto por su sonido o función y el niño dice el nombre.";
            } else {
                customInstruction = `¡Hola ${displayName}! Vamos a decir esta palabra por trocitos. Repite las sílabas.`;
                specificPrompt = "Juego: Repite sílabas. Divide una palabra en sílabas (ej: 'ca-sa').";
            }
        } else {
            activityType = hardGames[Math.floor(Math.random() * hardGames.length)];
            if (activityType === ActivityType.COMPLETE_WORD) {
                customInstruction = `¡Hola ${displayName}! A esta palabra le falta un trocito. ¿Puedes completarla?`;
                specificPrompt = "Juego: Completa la palabra. Falta una sílaba (ej: 'ma-po-sa' falta 'ri').";
            } else if (activityType === ActivityType.MISSING_LETTER) {
                customInstruction = `¡Hola ${displayName}! ¿Qué letra falta en esta palabra?`;
                specificPrompt = "Juego: Di la letra faltante. Falta una sola letra (ej: 'pe_ro' falta 'r'). Proporciona 3 opciones de letras.";
            } else {
                customInstruction = `¡Hola ${displayName}! Construye la palabra completa usando la imagen.`;
                specificPrompt = "Juego: Construye la palabra desde la imagen. El niño debe decir o formar la palabra completa viendo la imagen.";
            }
        }

        const promptText = `
            Eres un experto en terapia de lenguaje infantil. Crea una actividad para un niño de nivel de dificultad '${difficulty}' y capacidad lingüística '${profile.level}'.
            
            ${specificPrompt}
            
            ACTIVIDADES REALIZADAS ANTERIORMENTE (EVITA REPETIR ESTAS):
            ${sessionHistory && sessionHistory.length > 0 ? sessionHistory.map(h => `- ${h.instruction}`).join('\n') : "Ninguna."}

            REGLAS IMPORTANTES:
            1. La instrucción DEBE ser exactamente: "${customInstruction}"
            2. El tipo DEBE ser: "${activityType}"
            3. USA VARIEDAD: Nunca repitas la misma palabra o concepto si es posible. Elige palabras nuevas, interesantes y educativas adecuadas para niños.
            4. CALIDAD SEMÁNTICA: La palabra elegida debe tener una imagen fácil de representar (objetos concretos, animales, acciones diarias).
            5. ADAPTACIÓN AL NIVEL:
               - Si el nivel es '${SyllabicLevel.PRESILABICO}': Usa palabras muy cortas, imágenes claras y mucha asociación visual.
               - Si el nivel es '${SyllabicLevel.SILABICO}': Enfócate en la segmentación silábica, sonidos iniciales y rimas.
               - Si el nivel es '${SyllabicLevel.ALFABETICO}': Enfócate en sílabas complejas, discriminación de letras y construcción de palabras enteras.
            6. Para 'repeat_syllables', incluye el array 'syllables'.
            7. Para 'missing_letter', incluye 'options' con 3 letras.
            8. Incluye un emoji representativo en 'emoji'.
            
            Responde solo JSON.
        `;

        const result = await getGenAI().models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [{ role: "user", parts: [{ text: promptText }] }],
            config: {
                responseMimeType: "application/json",
                responseSchema: activitySchema,
            }
        });

        if (!result.text) throw new Error("Empty response from AI");

        const activityData = JSON.parse(result.text);
        
        // Generar imagen para la palabra
        const imageUrl = await generateImage(activityData.word || activityData.fullWord || activityData.correctAnswer);
        
        return {
            ...activityData,
            id: Math.random().toString(36).substr(2, 9),
            levelId,
            imageUrl,
            type: activityType
        };
    } catch (error) {
        console.error("Error generating activity, using fallback:", error);
        const fallbacks = FALLBACK_ACTIVITIES[difficulty];
        const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        return {
            ...fallback,
            id: Math.random().toString(36).substr(2, 9),
            levelId
        };
    }
};

export const generateFeedback = async (isCorrect: boolean, displayName: string, activity: Activity, userAnswer: string): Promise<string> => {
    try {
        const { instruction, correctAnswer } = activity;
        const promptText = isCorrect
            ? `Genera un mensaje muy corto, positivo y de celebración para ${displayName}. Una sola oración simple.`
            : `Genera un feedback gentil y educativo para ${displayName}. La instrucción fue "${instruction}", respondió "${userAnswer}" y era "${correctAnswer}". Explica la regla sin usar palabras negativas.`;

        const result = await getGenAI().models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [{ role: "user", parts: [{ text: promptText }] }]
        });

        return result.text.trim() || (isCorrect ? "¡Muy bien!" : "¡Sigue intentando!");
    } catch (error) {
        console.error("Error generating feedback, using fallback:", error);
        if (isCorrect) {
            return `¡Excelente trabajo, ${displayName}!`;
        } else {
            return `¡Buen intento, ${displayName}! La respuesta era ${activity.correctAnswer}. ¡Sigue practicando!`;
        }
    }
};

export const generateSupportStrategies = async (profileData: Omit<UserProfile, 'id' | 'supportStrategies' | 'score' | 'correctAnswersStreak' | 'history'>): Promise<string[]> => {
    try {
        const { age, learningStyle, specialNeedType, focusAreas } = profileData;
        const promptText = `Genera 2 o 3 estrategias de apoyo para un niño de ${age} años, estilo ${learningStyle}, necesidad ${specialNeedType}, áreas ${focusAreas.join(', ')}. Responde solo un array JSON de strings.`;

        const result = await getGenAI().models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [{ role: "user", parts: [{ text: promptText }] }],
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        return JSON.parse(result.text || "[]");
    } catch (error) {
        console.error("Error generating support strategies, using fallback:", error);
        return [
            "Usar apoyos visuales constantes durante las actividades.",
            "Realizar sesiones cortas de 10-15 minutos para mantener el enfoque.",
            "Reforzar positivamente cada intento de comunicación oral."
        ];
    }
};

export const generateSessionSummary = async (displayName: string, sessionHistory: SessionActivityRecord[]): Promise<string> => {
    try {
        const activitiesCompleted = sessionHistory.length;
        const correctAnswers = sessionHistory.filter((a: any) => a.isCorrect).length;
        const promptText = `Genera un mensaje de felicitación entusiasta para ${displayName} por completar ${activitiesCompleted} actividades con ${correctAnswers} aciertos. Enfócate en el esfuerzo.`;

        const result = await getGenAI().models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [{ role: "user", parts: [{ text: promptText }] }]
        });

        return result.text.trim() || `¡Increíble trabajo hoy, ${displayName}!`;
    } catch (error) {
        console.error("Error generating session summary, using fallback:", error);
        return `¡Increíble trabajo hoy, ${displayName}! Completaste tu sesión de práctica con mucho esfuerzo. ¡Nos vemos en la próxima aventura!`;
    }
};
