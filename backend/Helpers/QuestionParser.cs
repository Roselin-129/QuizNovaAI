using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Text.RegularExpressions;
using QuizNova.API.DTOs;

namespace QuizNova.API.Helpers
{
    public static class QuestionParser
    {
        public static List<CreateQuestionDto> ParseQuestions(string fileContent, string fileName)
        {
            var questions = new List<CreateQuestionDto>();
            var extension = Path.GetExtension(fileName).ToLower();

            if (extension == ".json")
            {
                try
                {
                    var options = new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    };
                    var parsed = JsonSerializer.Deserialize<List<CreateQuestionDto>>(fileContent, options);
                    if (parsed != null)
                    {
                        questions.AddRange(parsed);
                    }
                }
                catch (Exception ex)
                {
                    throw new Exception("Failed to parse JSON file. Ensure it is a valid JSON array of questions: " + ex.Message);
                }
            }
            else if (extension == ".csv")
            {
                try
                {
                    using (var reader = new StringReader(fileContent))
                    {
                        string? headerLine = reader.ReadLine(); // Read header
                        string? line;
                        while ((line = reader.ReadLine()) != null)
                        {
                            if (string.IsNullOrWhiteSpace(line)) continue;

                            // Simple CSV splitting that handles basic commas
                            var parts = ParseCsvLine(line);
                            if (parts.Count >= 6)
                            {
                                questions.Add(new CreateQuestionDto
                                {
                                    QuestionText = parts[0].Trim('"').Trim(),
                                    OptionA = parts[1].Trim('"').Trim(),
                                    OptionB = parts[2].Trim('"').Trim(),
                                    OptionC = parts[3].Trim('"').Trim(),
                                    OptionD = parts[4].Trim('"').Trim(),
                                    CorrectAnswer = parts[5].Trim('"').Trim().ToUpper()
                                });
                            }
                        }
                    }
                }
                catch (Exception ex)
                {
                    throw new Exception("Failed to parse CSV file. Ensure it has columns: questionText, optionA, optionB, optionC, optionD, correctAnswer. Details: " + ex.Message);
                }
            }
            else // Default to txt parsing
            {
                try
                {
                    using (var reader = new StringReader(fileContent))
                    {
                        string? line;
                        CreateQuestionDto? currentQuestion = null;
                        
                        while ((line = reader.ReadLine()) != null)
                        {
                            var trimmedLine = line.Trim();
                            if (string.IsNullOrEmpty(trimmedLine)) continue;

                            // Match Question: line
                            if (trimmedLine.StartsWith("Question:", StringComparison.OrdinalIgnoreCase))
                            {
                                if (currentQuestion != null && IsValidQuestion(currentQuestion))
                                {
                                    questions.Add(currentQuestion);
                                }
                                currentQuestion = new CreateQuestionDto
                                {
                                    QuestionText = trimmedLine.Substring(9).Trim()
                                };
                            }
                            else if (currentQuestion != null)
                            {
                                if (StartsWithOption(trimmedLine, out string optPrefix, out string optVal))
                                {
                                    switch (optPrefix)
                                    {
                                        case "A": currentQuestion.OptionA = optVal; break;
                                        case "B": currentQuestion.OptionB = optVal; break;
                                        case "C": currentQuestion.OptionC = optVal; break;
                                        case "D": currentQuestion.OptionD = optVal; break;
                                    }
                                }
                                else if (trimmedLine.StartsWith("Answer:", StringComparison.OrdinalIgnoreCase))
                                {
                                    currentQuestion.CorrectAnswer = trimmedLine.Substring(7).Trim().ToUpper();
                                }
                            }
                        }

                        // Add final question if exists
                        if (currentQuestion != null && IsValidQuestion(currentQuestion))
                        {
                            questions.Add(currentQuestion);
                        }
                    }
                }
                catch (Exception ex)
                {
                    throw new Exception("Failed to parse text file. Details: " + ex.Message);
                }
            }

            return questions;
        }

        private static bool StartsWithOption(string line, out string prefix, out string val)
        {
            prefix = "";
            val = "";
            
            // Matches: A) Option text, A. Option text, [A] Option text, etc.
            var match = Regex.Match(line, @"^([A-D])[\)\.\s\]]+(.*)$", RegexOptions.IgnoreCase);
            if (match.Success)
            {
                prefix = match.Groups[1].Value.ToUpper();
                val = match.Groups[2].Value.Trim();
                return true;
            }
            return false;
        }

        private static bool IsValidQuestion(CreateQuestionDto q)
        {
            return !string.IsNullOrWhiteSpace(q.QuestionText) &&
                   !string.IsNullOrWhiteSpace(q.OptionA) &&
                   !string.IsNullOrWhiteSpace(q.OptionB) &&
                   !string.IsNullOrWhiteSpace(q.CorrectAnswer);
        }

        private static List<string> ParseCsvLine(string csvLine)
        {
            var result = new List<string>();
            bool inQuotes = false;
            var currentToken = new System.Text.StringBuilder();

            for (int i = 0; i < csvLine.Length; i++)
            {
                char c = csvLine[i];
                if (c == '"')
                {
                    inQuotes = !inQuotes;
                }
                else if (c == ',' && !inQuotes)
                {
                    result.Add(currentToken.ToString());
                    currentToken.Clear();
                }
                else
                {
                    currentToken.Append(c);
                }
            }
            result.Add(currentToken.ToString());
            return result;
        }
    }
}
