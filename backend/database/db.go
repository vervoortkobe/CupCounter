package database

import (
	"cupcounter-backend/models"
	"os"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func Connect() error {
	var err error
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "sqlite.db"
	}
	DB, err = gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		return err
	}
	return nil
}

func Migrate() error {
	return DB.AutoMigrate(
		&models.Project{},
		&models.Laadbon{},
		&models.LaadbonCupType{},
		&models.Retourbon{},
		&models.RetourbonCupType{},
		&models.Wasrapport{},
		&models.WasrapportCupRow{},
		&models.CupType{},
		&models.Picture{},
	)
}
