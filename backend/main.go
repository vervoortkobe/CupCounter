package main

import (
	"cupcounter-backend/database"
	"cupcounter-backend/routes"

	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	if err := database.Connect(); err != nil {
		panic("Failed to connect to database: " + err.Error())
	}
	if err := database.Migrate(); err != nil {
		panic("Failed to run migrations: " + err.Error())
	}

	app := fiber.New(fiber.Config{
		AppName: "cupcounter API",
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,PATCH,DELETE,OPTIONS",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))

	routes.Setup(app)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	app.Listen(":" + port)
}
