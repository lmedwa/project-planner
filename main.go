package main

import (
	"encoding/json"
	"log"
	"net/http"
	"github.com/joho/godotenv"
	"os"
)

type Step struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}

type Stack struct {
	Languages   []string `json:"languages"`
	Frameworks  []string `json:"frameworks"`
	Libraries   []string `json:"libraries"`
	Environment []string `json:"environment"`
}

type Plan struct {
	Summary string `json:"summary"`
	Steps   []Step `json:"steps"`
	Stack   Stack  `json:"stack"`
}

type PlanRequest struct {
	Idea string `json:"idea"`
}

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}
	apiKey := os.Getenv("ANTHROPIC_API_KEY")
	if apiKey == ""{
		log.Fatal("Error loading api key")
	}

	fs := http.FileServer(http.Dir("web"))
	http.Handle("/", fs)
	http.HandleFunc("/api/plan", planHandler)
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func planHandler(w http.ResponseWriter, r *http.Request) {
	var req PlanRequest
	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		http.Error(w, "invalid request", http.StatusBadRequest)
		return
	}

	plan := Plan{
		Summary: req.Idea,
		Steps: []Step{
			{Title: "First step", Description: "Do the first thing"},
		},
		Stack: Stack{
			Languages: []string{"Go"},
		},
	}
	data, err := json.Marshal(plan)
	if err != nil {
		http.Error(w, "could not build plan", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Write(data)

}
