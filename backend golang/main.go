package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"os"

	"github.com/joho/godotenv"
	_ "github.com/jackc/pgx/v5/stdlib"
)

type EducationScope struct {
	Label       string `json:"label"`
	Description string `json:"description"`
}

type Education struct {
	ID                  int              `json:"id"`
	Period              string           `json:"period"`
	Institution         string           `json:"institution"`
	Degree              string           `json:"degree"`
	Location            string           `json:"location"`
	AcademicAchievement string           `json:"academicAchievement"`
	GPA                 float64          `json:"gpa"`
	Scopes              []EducationScope `json:"scopes"`
	Technologies        []string         `json:"technologies"`
}

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Println(".env file not found")
	}

	db, err := sql.Open("pgx", os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Database connection error:", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatal("Cannot connect to PostgreSQL:", err)
	}

	log.Println("Connected to PostgreSQL successfully")

	mux := http.NewServeMux()
	mux.HandleFunc("/api/education", getEducation(db))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running at http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, corsMiddleware(mux)))
}

func getEducation(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		query := `
			SELECT id, period, institution, degree, location,
			       academic_achievement, gpa, scopes, technologies
			FROM education
			ORDER BY id ASC
		`

		rows, err := db.QueryContext(r.Context(), query)
		if err != nil {
			log.Println("Query error:", err)
			http.Error(w, "Failed to retrieve education", http.StatusInternalServerError)
			return
		}
		defer rows.Close()

		educationList := []Education{}

		for rows.Next() {
			var item Education
			var scopesJSON []byte

			err := rows.Scan(
				&item.ID,
				&item.Period,
				&item.Institution,
				&item.Degree,
				&item.Location,
				&item.AcademicAchievement,
				&item.GPA,
				&scopesJSON,
				&item.Technologies,
			)

			if err != nil {
				log.Println("Scan error:", err)
				http.Error(w, "Failed to read education", http.StatusInternalServerError)
				return
			}

			if err := json.Unmarshal(scopesJSON, &item.Scopes); err != nil {
				log.Println("JSON error:", err)
				http.Error(w, "Invalid scope data", http.StatusInternalServerError)
				return
			}

			educationList = append(educationList, item)
		}

		if err := rows.Err(); err != nil {
			log.Println("Rows error:", err)
			http.Error(w, "Failed to process education", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(educationList)
	}
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:4200")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
