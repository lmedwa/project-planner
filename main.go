package main 

import (
	"net/http"
	"log"
)

type Step struct {
	Title string `json:"title"`
	Description string `json:"description"`
}

type Stack struct {
	Languages []string `json:"languages"`
	Frameworks []string `json:"frameworks"`
	Libraries []string `json:"libraries"`
	Environment []string `json:"environment"`
}

type Plan struct {
	Summary string `json:"summary"`
	Steps []Step `json:"steps"`
	Stack Stack `json:"stack"`
}

func main() {
	fs := http.FileServer(http.Dir("web"))
	http.Handle("/", fs)
	http.HandleFunc("/api/plan", planHandler)
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func planHandler(w http.ResponseWriter, r *http.Request){

}