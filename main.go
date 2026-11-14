package main 

import (
	"net/http"
	"log"
)

func main() {
	fs := http.FileServer(http.Dir("web"))
	http.Handle("/", fs)
	log.Fatal(http.ListenAndServe(":8080", nil))
}