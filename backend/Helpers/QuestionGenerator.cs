using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using QuizNova.API.DTOs;

namespace QuizNova.API.Helpers
{
    public static class QuestionGenerator
    {
        private static readonly string[] DefVerbs = new[]
        {
            " is defined as ", " is refers to ", " refers to ", " is a ", " is an ", " are a ", " are an ",
            " is the ", " are the ", " was the ", " were the ", " means ", " denotes ", " refers to "
        };

        private static readonly string[] FallbackDistractors = new[]
        {
            "None of the above", "All of the mentioned", "Both A and B", "Does not apply",
            "Initial parameter settings", "Alternative system configurations", "Legacy framework designs",
            "Standard execution profiles", "Default environment settings"
        };

        public static List<CreateQuestionDto> GenerateQuestions(string rawText, int targetCount)
        {
            var questions = new List<CreateQuestionDto>();
            if (string.IsNullOrWhiteSpace(rawText)) return questions;

            // Clean text and split into sentences
            var sentences = SplitIntoSentences(rawText);
            var subjectsList = new List<string>();
            var facts = new List<(string Subject, string Context, string FullSentence)>();

            foreach (var sentence in sentences)
            {
                var cleaned = sentence.Trim();
                if (cleaned.Length < 20 || cleaned.Length > 200) continue;

                // Look for definitions
                bool foundDef = false;
                foreach (var verb in DefVerbs)
                {
                    int verbIdx = cleaned.IndexOf(verb, StringComparison.OrdinalIgnoreCase);
                    if (verbIdx > 5)
                    {
                        var subject = cleaned.Substring(0, verbIdx).Trim();
                        var context = cleaned.Substring(verbIdx + verb.Length).Trim();

                        // Clean subject (get the last few words to avoid long phrases)
                        var words = subject.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                        if (words.Length > 0 && words.Length <= 4)
                        {
                            var cleanedSubject = string.Join(" ", words);
                            if (cleanedSubject.Length > 2 && char.IsLetter(cleanedSubject[0]))
                            {
                                facts.Add((cleanedSubject, context, cleaned));
                                subjectsList.Add(cleanedSubject);
                                foundDef = true;
                                break;
                            }
                        }
                    }
                }

                // If not a clear definition, extract key capitalized terms
                if (!foundDef)
                {
                    var matches = Regex.Matches(cleaned, @"\b[A-Z][a-zA-Z]{3,}\b");
                    if (matches.Count > 0)
                    {
                        var keyTerm = matches[0].Value;
                        if (cleaned.Contains(keyTerm))
                        {
                            var replaced = Regex.Replace(cleaned, @"\b" + Regex.Escape(keyTerm) + @"\b", "_______", RegexOptions.IgnoreCase);
                            facts.Add((keyTerm, replaced, cleaned));
                            subjectsList.Add(keyTerm);
                        }
                    }
                }
            }

            // De-duplicate subjects
            subjectsList = subjectsList.Distinct().ToList();

            // Generate questions from extracted facts
            var random = new Random();
            var shuffledFacts = facts.OrderBy(x => random.Next()).ToList();

            foreach (var fact in shuffledFacts)
            {
                if (questions.Count >= targetCount) break;

                // Build question text
                string qText;
                string correctAnswer = fact.Subject;

                if (fact.Context.Contains("_______"))
                {
                    qText = $"Complete the statement: \"{fact.Context}\"";
                }
                else
                {
                    qText = $"Which term best fits this description: \"{fact.Context.TrimEnd('.')}\"?";
                }

                // Gather distractors
                var distractors = subjectsList
                    .Where(s => !string.Equals(s, correctAnswer, StringComparison.OrdinalIgnoreCase))
                    .OrderBy(x => random.Next())
                    .Take(3)
                    .ToList();

                // Add fallback distractors if needed
                int fallbackIdx = 0;
                while (distractors.Count < 3)
                {
                    var fallback = FallbackDistractors[fallbackIdx % FallbackDistractors.Length];
                    if (!distractors.Contains(fallback) && !string.Equals(fallback, correctAnswer, StringComparison.OrdinalIgnoreCase))
                    {
                        distractors.Add(fallback);
                    }
                    fallbackIdx++;
                }

                // Shuffle options A, B, C, D
                var options = new List<string> { correctAnswer };
                options.AddRange(distractors);
                options = options.OrderBy(x => random.Next()).ToList();

                int correctIndex = options.IndexOf(correctAnswer);
                string correctLetter = ((char)('A' + correctIndex)).ToString();

                questions.Add(new CreateQuestionDto
                {
                    QuestionText = qText,
                    OptionA = options[0],
                    OptionB = options[1],
                    OptionC = options[2],
                    OptionD = options[3],
                    CorrectAnswer = correctLetter
                });
            }

            // If we still have fewer questions than requested, generate generic placeholder questions from the text
            int sentenceIdx = 0;
            while (questions.Count < targetCount && sentences.Count > 0)
            {
                var sentence = sentences[sentenceIdx % sentences.Count].Trim();
                if (sentence.Length > 25 && sentence.Length < 180)
                {
                    var words = sentence.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                    var candidateWord = words.OrderByDescending(w => w.Length).FirstOrDefault(w => w.Length > 5 && char.IsLetter(w[0]));

                    if (candidateWord != null)
                    {
                        var cleanWord = Regex.Replace(candidateWord, @"[^\w]", "");
                        var qText = $"In reference to the document, complete the statement: \"{sentence.Replace(candidateWord, "_______")}\"";
                        
                        var options = new List<string> { cleanWord, "Framework", "Metadata", "Configuration" };
                        options = options.OrderBy(x => random.Next()).ToList();

                        int correctIndex = options.IndexOf(cleanWord);
                        string correctLetter = ((char)('A' + correctIndex)).ToString();

                        questions.Add(new CreateQuestionDto
                        {
                            QuestionText = qText,
                            OptionA = options[0],
                            OptionB = options[1],
                            OptionC = options[2],
                            OptionD = options[3],
                            CorrectAnswer = correctLetter
                        });
                    }
                }
                sentenceIdx++;
                if (sentenceIdx > sentences.Count * 2) break; // Break loop if we are looping too much
            }

            return questions;
        }

        private static List<string> SplitIntoSentences(string text)
        {
            // Simple regex to split by common sentence end punctuation
            var sentences = Regex.Split(text, @"(?<=[.!?])\s+|\n+");
            return sentences.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
        }
    }
}
