package routes

import (
	"cupcounter-backend/handlers"

	"github.com/gofiber/fiber/v2"
)

func Setup(app *fiber.App) {
	api := app.Group("/api")

	// Projects
	api.Get("/projects", handlers.GetProjects)
	api.Post("/projects", handlers.CreateProject)
	api.Get("/projects/:id", handlers.GetProject)
	api.Put("/projects/:id", handlers.UpdateProject)
	api.Delete("/projects/:id", handlers.DeleteProject)
	api.Patch("/projects/:id/complete", handlers.CompleteProject)
	api.Patch("/projects/:id/reopen", handlers.ReopenProject)

	// Laadbonnens (laadbonnen)
	api.Get("/projects/:projectId/load-notes", handlers.GetLaadbonnen)
	api.Post("/projects/:projectId/load-notes", handlers.CreateLoadNote)
	api.Get("/load-notes/:id", handlers.GetLoadNote)
	api.Put("/load-notes/:id", handlers.UpdateLoadNote)
	api.Delete("/load-notes/:id", handlers.DeleteLoadNote)

	// Retourbonnen (retourbonnen)
	api.Get("/projects/:projectId/return-notes", handlers.GetRetourbonnen)
	api.Post("/projects/:projectId/return-notes", handlers.CreateReturnNote)
	api.Get("/return-notes/:id", handlers.GetReturnNote)
	api.Put("/return-notes/:id", handlers.UpdateReturnNote)
	api.Delete("/return-notes/:id", handlers.DeleteReturnNote)

	// Wasrapporten (wasrapporten)
	api.Get("/projects/:projectId/wash-reports", handlers.GetWasrapporten)
	api.Post("/projects/:projectId/wash-reports", handlers.CreateWashReport)
	api.Get("/wash-reports/:id", handlers.GetWashReport)
	api.Put("/wash-reports/:id", handlers.UpdateWashReport)
	api.Delete("/wash-reports/:id", handlers.DeleteWashReport)
	api.Patch("/wash-reports/:id/finish", handlers.FinishWashReport)

	// Wasrapporten with grouped rows
	api.Get("/wash-reports/:id/groups", handlers.GetWashReportWithGroups)
	api.Get("/projects/:projectId/wash-reports/groups", handlers.GetWasrapportenWithGroups)

	// Cup types (categorieën)
	api.Get("/cup-types", handlers.GetCupTypes)
	api.Post("/cup-types", handlers.CreateCupType)
	api.Get("/cup-types/:id", handlers.GetCupType)
	api.Put("/cup-types/:id", handlers.UpdateCupType)
	api.Delete("/cup-types/:id", handlers.DeleteCupType)

	// Cup type photos
	api.Post("/cup-types/:id/photo/:field", handlers.UploadCupTypePhoto)
	api.Get("/cup-types/:id/photo/:field", handlers.GetCupTypePhotos)

	// Photos (BLOB storage)
	api.Post("/projects/:projectId/photos", handlers.UploadPhoto)
	api.Get("/projects/:projectId/photos", handlers.GetPhotos)
	api.Get("/projects/:projectId/photos/:photoId", handlers.GetPhoto)
	api.Delete("/projects/:projectId/photos/:photoId", handlers.DeletePhoto)
}
