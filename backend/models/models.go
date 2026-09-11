package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Project struct {
	ID           string         `json:"id" gorm:"primaryKey"`
	Name         string         `json:"name" gorm:"not null;unique"`
	Status       string         `json:"status" gorm:"default:active"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	Laadbonnen   []Laadbon      `json:"laadbonnen,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	Retourbonnen []Retourbon    `json:"retourbonnen,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	Wasrapporten []Wasrapport   `json:"wasrapporten,omitempty" gorm:"foreignKey:ProjectID;constraint:OnDelete:CASCADE"`
	Photos       []Picture      `json:"photos,omitempty" gorm:"foreignKey:ProjectID"`
}

func (p *Project) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}

type Laadbon struct {
	ID           string           `json:"id" gorm:"primaryKey"`
	ProjectID    string           `json:"project_id" gorm:"not null;index"`
	Project      *Project         `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Date         string           `json:"date" gorm:"not null"`
	PreparedBy   string           `json:"prepared_by"`
	TotalPallets int              `json:"total_pallets"`
	TotalBoxes   int              `json:"total_boxes"`
	TransportBy  string           `json:"transport_by"`
	Status       string           `json:"status" gorm:"default:concept"`
	CreatedAt    time.Time        `json:"created_at"`
	UpdatedAt    time.Time        `json:"updated_at"`
	CupTypes     []LaadbonCupType `json:"cup_types,omitempty" gorm:"foreignKey:LaadbonID;constraint:OnDelete:CASCADE"`
	Photos       []Picture        `json:"photos,omitempty" gorm:"foreignKey:EntityID;constraint:OnDelete:CASCADE"`
}

func (l *Laadbon) BeforeCreate(tx *gorm.DB) error {
	if l.ID == "" {
		l.ID = uuid.New().String()
	}
	return nil
}

type LaadbonCupType struct {
	ID         string `json:"id" gorm:"primaryKey"`
	LaadbonID  string `json:"laadbon_id" gorm:"not null;index"`
	CupType    string `json:"cup_type" gorm:"not null"`
	BoxCount   int    `json:"box_count" gorm:"not null"`
	CupsPerBox int    `json:"cups_per_box" gorm:"not null"`
}

func (l *LaadbonCupType) BeforeCreate(tx *gorm.DB) error {
	if l.ID == "" {
		l.ID = uuid.New().String()
	}
	return nil
}

type Retourbon struct {
	ID           string             `json:"id" gorm:"primaryKey"`
	ProjectID    string             `json:"project_id" gorm:"not null;index"`
	Project      *Project           `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Date         string             `json:"date" gorm:"not null"`
	CountedBy    string             `json:"counted_by" gorm:"not null"`
	TotalPallets int                `json:"total_pallets" gorm:"not null"`
	TotalBoxes   int                `json:"total_boxes" gorm:"not null"`
	Status       string             `json:"status" gorm:"default:concept"`
	CreatedAt    time.Time          `json:"created_at"`
	UpdatedAt    time.Time          `json:"updated_at"`
	CupTypes     []RetourbonCupType `json:"cup_types,omitempty" gorm:"foreignKey:RetourbonID;constraint:OnDelete:CASCADE"`
}

func (r *Retourbon) BeforeCreate(tx *gorm.DB) error {
	if r.ID == "" {
		r.ID = uuid.New().String()
	}
	return nil
}

type RetourbonCupType struct {
	ID          string `json:"id" gorm:"primaryKey"`
	RetourbonID string `json:"retourbon_id" gorm:"not null;index"`
	Name        string `json:"name" gorm:"not null"`
	Count       int    `json:"count" gorm:"not null"`
	EmptyBoxes  int    `json:"empty_boxes" gorm:"default:0"`
}

func (r *RetourbonCupType) BeforeCreate(tx *gorm.DB) error {
	if r.ID == "" {
		r.ID = uuid.New().String()
	}
	return nil
}

type Wasrapport struct {
	ID        string             `json:"id" gorm:"primaryKey"`
	ProjectID string             `json:"project_id" gorm:"not null;index"`
	Project   *Project           `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Date      string             `json:"date" gorm:"not null"`
	CountedBy string             `json:"counted_by" gorm:"not null"`
	Status    string             `json:"status" gorm:"default:concept"`
	CreatedAt time.Time          `json:"created_at"`
	UpdatedAt time.Time          `json:"updated_at"`
	CupRows   []WasrapportCupRow `json:"cup_rows,omitempty" gorm:"foreignKey:WasrapportID;constraint:OnDelete:CASCADE"`
}

func (w *Wasrapport) BeforeCreate(tx *gorm.DB) error {
	if w.ID == "" {
		w.ID = uuid.New().String()
	}
	return nil
}

type WasrapportCupRow struct {
	ID                 string `json:"id" gorm:"primaryKey"`
	WasrapportID       string `json:"wasrapport_id" gorm:"not null;index"`
	Category           string `json:"category" gorm:"not null"` // "clean", "rejected", "rewash"
	CupType            string `json:"cup_type" gorm:"not null"`
	CupsPerBox         int    `json:"cups_per_box" gorm:"not null"`
	FullBoxes          int    `json:"full_boxes" gorm:"default:0"`
	RemainingInLastBox int    `json:"remaining_in_last_box" gorm:"default:0"`
	SortOrder          int    `json:"sort_order" gorm:"default:0"`
}

func (w *WasrapportCupRow) BeforeCreate(tx *gorm.DB) error {
	if w.ID == "" {
		w.ID = uuid.New().String()
	}
	return nil
}

type CupType struct {
	ID           string    `json:"id" gorm:"primaryKey"`
	Name         string    `json:"name" gorm:"not null;unique"`
	CupsPerBox   int       `json:"cups_per_box" gorm:"not null"`
	CupsPerStack int       `json:"cups_per_stack" gorm:"default:0"`
	StacksPerBox int       `json:"stacks_per_box" gorm:"default:0"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

func (c *CupType) BeforeCreate(tx *gorm.DB) error {
	if c.ID == "" {
		c.ID = uuid.New().String()
	}
	return nil
}

type Picture struct {
	ID           string    `json:"id" gorm:"primaryKey"`
	ProjectID    string    `json:"project_id" gorm:"not null;index"`
	Project      *Project  `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	EntityType   string    `json:"entity_type" gorm:"not null;index"`
	EntityID     string    `json:"entity_id" gorm:"not null;index"`
	PalletNumber int       `json:"pallet_number,omitempty"`
	Data         []byte    `json:"-" gorm:"type:blob"`
	ContentType  string    `json:"content_type"`
	CreatedAt    time.Time `json:"created_at"`
}

func (p *Picture) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}
