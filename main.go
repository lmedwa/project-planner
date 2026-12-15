package main 

import (
	"net/http"
	"log"
)

func main() {
	fs := http.FileServer(http.Dir("web"))
	http.Handle("/", fs)
	http.HandleFunc("/api/plan", planHandler)
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func planHandler(w http.ResponseWriter, r *http.Request){

}