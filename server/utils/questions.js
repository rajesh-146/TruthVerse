// TRUTH QUESTIONS

export const truthQuestions = [
  "What is your biggest fear?",
  "What is the most embarrassing thing you have ever done?",
  "Who was your first crush?",
  "What is one secret you have never told anyone?",
  "What is the biggest lie you have ever told?",
  "What is one thing you wish you could change about yourself?",
  "What is your biggest weakness?",
  "What is the strangest dream you have ever had?",
  "Who knows you the best?",
  "What is something you are afraid to admit?",
  "What is your biggest regret?",
  "What is one thing you have done that you are proud of?",
  "What is the most childish thing you still do?",
  "What is the last thing you searched on your phone?",
  "What is one habit you want to quit?",
  "What is something that always makes you happy?",
  "What is your most awkward school or college memory?",
  "What is the funniest excuse you have ever made?",
  "What is one thing you would never tell your parents?",
  "What is the most embarrassing message you have sent?",
  "What is something you pretend to understand but actually don't?",
  "What is your biggest insecurity?",
  "Who would you call first in an emergency?",
  "What is the weirdest food combination you enjoy?",
  "What is one thing you have never tried but want to?",
  "What is the most useless talent you have?",
  "What is the worst advice you have ever followed?",
  "What is one thing you would do if nobody judged you?",
  "What is your dream destination?",
  "What is one goal you really want to achieve?",
];

// DARE CHALLENGES

export const dareQuestions = [
  "Do 10 jumping jacks.",
  "Sing your favorite song for 20 seconds.",
  "Dance without music for 30 seconds.",
  "Do your best celebrity impression.",
  "Speak in a funny accent for the next minute.",
  "Do 10 squats.",
  "Tell a joke without laughing.",
  "Act like a robot for 30 seconds.",
  "Make your funniest face.",
  "Pretend to be a news reporter for 30 seconds.",
  "Say the alphabet backwards as far as you can.",
  "Do your best victory celebration.",
  "Walk like a model for 20 seconds.",
  "Try to touch your nose with your tongue.",
  "Speak only in questions for 30 seconds.",
  "Do five push-ups.",
  "Pretend you are a famous movie character.",
  "Make up a short rap about the person next to you.",
  "Do an animal impression and let others guess it.",
  "Tell everyone a funny story using a dramatic voice.",
  "Freeze like a statue for 30 seconds.",
  "Try to make another player laugh without touching them.",
  "Do your best dance move.",
  "Say three compliments about another player.",
  "Pretend to receive an award and give a speech.",
  "Talk like a cartoon character for one minute.",
  "Do a slow-motion action scene.",
  "Create a funny handshake with another player.",
  "Act like you just won the lottery.",
  "Do your best superhero pose for 20 seconds.",
];

// RANDOM QUESTION HELPERS

export const getRandomTruth = () => {
  const index = Math.floor(
    Math.random() * truthQuestions.length
  );

  return truthQuestions[index];
};


export const getRandomDare = () => {
  const index = Math.floor(
    Math.random() * dareQuestions.length
  );

  return dareQuestions[index];
};