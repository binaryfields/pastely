package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"pastely/internal/config"
	"pastely/internal/db"
	"pastely/internal/handler"
	"pastely/internal/repository"
	"pastely/internal/service"
	"syscall"
	"time"
)

func main() {
	config, err := config.LoadConfig(".env")
	if err != nil {
		log.Fatalf("failed to load config: %v", err)
	}

	db, err := db.NewDB(config)
	if err != nil {
		log.Fatalf("failed to oepn db connection: %v", err)
	}
	defer db.Close()

	snippetRepo := repository.NewSnippetDBRepo(db)
	snippetService := service.NewSnippetService(snippetRepo)
	snippetHandler := handler.NewSnippetHandler(snippetService)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /snippets", snippetHandler.ListSnippets)
	mux.HandleFunc("POST /snippets/create", snippetHandler.CreateSnippet)
	mux.HandleFunc("GET /snippets/{id}", snippetHandler.GetSnippet)
	mux.HandleFunc("DELETE /snippets/{id}", snippetHandler.DeleteSnippet)

	server := &http.Server{
		Addr:         fmt.Sprintf("%s:%d", config.ServerHost, config.ServerPort),
		Handler:      mux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("failed to start server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("server forced to shutdown: %v", err)
	}

	log.Println("server exiting")
}
