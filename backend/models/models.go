package models

import "time"

type Project struct {
	ID           uint         `json:"id" gorm:"primaryKey"`
	Name         string       `json:"name" gorm:"not null"`
	Status      string    `json:"status" gorm:"default:bezig"`
	CreatedAt    time.Time    `json:"created_at"`
	UpdatedAt    time.Time    `json:"updated_at"`
	LoadNotes    []Laadbon    `json:"load_notes,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	ReturnNotes  []Retourbon  `json:"return_notes,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	WashReports  []Wasrapport `json:"wash_reports,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	Photos       []Foto       `json:"photos,omitempty" gorm:"foreignKey:ProjectID"`
}

type Laadbon struct {
	ID              uint      `json:"id" gorm:"primaryKey"`
	ProjectID       uint      `json:"project_id" gorm:"not null;index"`
	Project         *Project  `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	CupType         string    `json:"cup_type" gorm:"not null"`
	BoxCount        int       `json:"box_count" gorm:"not null"`
	CupsPerBox      int       `json:"cups_per_box" gorm:"not null"`
	Company         string    `json:"company"`
	Date            string    `json:"date" gorm:"not null"`
	Status          string    `json:"status" gorm:"default:concept"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type Retourbon struct {
	ID              uint                `json:"id" gorm:"primaryKey"`
	ProjectID       uint                `json:"project_id" gorm:"not null;index"`
	Project         *Project            `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Date            string              `json:"date" gorm:"not null"`
	CountedBy       string              `json:"counted_by" gorm:"not null"`
	TotalPallets    int                 `json:"total_pallets" gorm:"not null"`
	TotalCups       int                 `json:"total_cups" gorm:"not null"`
	Status          string              `json:"status" gorm:"default:concept"`
	CreatedAt       time.Time           `json:"created_at"`
	UpdatedAt       time.Time           `json:"updated_at"`
	CupTypes        []RetourbonCupType  `json:"cup_types,omitempty" gorm:"foreignKey:RetourbonID;constraint:OnDelete:CASCADE"`
}

type RetourbonCupType struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	RetourbonID uint      `json:"retourbon_id" gorm:"not null;index"`
	Name        string    `json:"name" gorm:"not null"`
	Count       int       `json:"count" gorm:"not null"`
}

type Wasrapport struct {
	ID          uint                `json:"id" gorm:"primaryKey"`
	ProjectID   uint                `json:"project_id" gorm:"not null;index"`
	Project     *Project            `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Date        string              `json:"date" gorm:"not null"`
	CountedBy   string              `json:"counted_by" gorm:"not null"`
	Status      string              `json:"status" gorm:"default:concept"`
	CreatedAt   time.Time           `json:"created_at"`
	UpdatedAt   time.Time           `json:"updated_at"`
	CupRows     []WasrapportCupRow  `json:"cup_rows,omitempty" gorm:"foreignKey:WasrapportID;constraint:OnDelete:CASCADE"`
}

type WasrapportCupRow struct {
	ID              uint   `json:"id" gorm:"primaryKey"`
	WasrapportID    uint   `json:"wasrapport_id" gorm:"not null;index"`
	Category        string `json:"category" gorm:"not null"` // "proper", "afkeur", "handwas"
	CupType         string `json:"cup_type" gorm:"not null"`
	CupsPerBox      int    `json:"cups_per_box" gorm:"not null"`
	RemainingInLastBox int  `json:"remaining_in_last_box" gorm:"default:0"`
	SortOrder       int    `json:"sort_order" gorm:"default:0"`
}

type CupType struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	Name         string    `json:"name" gorm:"not null;unique"`
	CupsPerBox   int       `json:"cups_per_box" gorm:"not null"`
	CupsPerStack int       `json:"cups_per_stack" gorm:"default:0"`
	StacksPerBox int       `json:"stacks_per_box" gorm:"default:0"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Foto struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	ProjectID    uint      `json:"project_id" gorm:"not null;index"`
	Project      *Project  `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	EntityType   string    `json:"entity_type" gorm:"not null;index"`
	EntityID     uint      `json:"entity_id" gorm:"not null;index"`
	PalletNumber int       `json:"pallet_number,omitempty"`
	Data         []byte    `json:"-" gorm:"type:blob"`
	ContentType  string    `json:"content_type"`
	CreatedAt    time.Time `json:"created_at"`
}
