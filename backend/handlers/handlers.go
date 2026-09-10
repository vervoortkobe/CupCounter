package handlers

import (
	"cupcounter-backend/database"
	"cupcounter-backend/models"
	"io"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
)

func getProject(c *fiber.Ctx) (models.Project, error) {
	id, err := c.ParamsInt("id")
	if err != nil {
		return models.Project{}, fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var project models.Project
	if err := database.DB.Preload("Laadbonnen.CupTypes").Preload("Retourbonnen.CupTypes").Preload("Wasrapporten.CupRows").First(&project, id).Error; err != nil {
		return models.Project{}, fiber.NewError(fiber.StatusNotFound, "Project not found")
	}
	return project, nil
}

func GetProjects(c *fiber.Ctx) error {
	var projects []models.Project
	status := c.Query("status")
	query := database.DB.Preload("Laadbonnen.CupTypes").Preload("Retourbonnen.CupTypes").Preload("Wasrapporten.CupRows")
	if status != "" {
		query = query.Where("status = ?", status)
	}
	query.Find(&projects)
	return c.JSON(projects)
}

func CreateProject(c *fiber.Ctx) error {
	var input struct {
		Name string `json:"name"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Name == "" {
		return fiber.NewError(fiber.StatusBadRequest, "Project name is required")
	}
	var existing models.Project
	if err := database.DB.Where("name = ?", input.Name).First(&existing).Error; err == nil {
		return fiber.NewError(fiber.StatusConflict, "Project name already exists")
	}
	project := models.Project{Name: input.Name, Status: "active"}
	if err := database.DB.Create(&project).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create project")
	}
	return c.Status(fiber.StatusCreated).JSON(project)
}

func GetProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	return c.JSON(project)
}

func UpdateProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	var input struct {
		Name   string `json:"name"`
		Status string `json:"status"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Name != "" {
		project.Name = input.Name
	}
	if input.Status != "" {
		project.Status = input.Status
	}
	database.DB.Save(&project)
	return c.JSON(project)
}

func DeleteProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	var loadNotes, retourbonnen, washReports, photos int64
	database.DB.Model(&models.Laadbon{}).Where("project_id = ?", project.ID).Count(&loadNotes)
	database.DB.Model(&models.Retourbon{}).Where("project_id = ?", project.ID).Count(&retourbonnen)
	database.DB.Model(&models.Wasrapport{}).Where("project_id = ?", project.ID).Count(&washReports)
	database.DB.Model(&models.Picture{}).Where("project_id = ?", project.ID).Count(&photos)
	if loadNotes > 0 || retourbonnen > 0 || washReports > 0 || photos > 0 {
		return fiber.NewError(fiber.StatusConflict, "Project kan niet worden verwijderd zolang er nog bonnen, rapporten of picture's bestaan")
	}
	database.DB.Delete(&project)
	return c.SendStatus(fiber.StatusNoContent)
}

func CompleteProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	project.Status = "completed"
	database.DB.Save(&project)
	return c.JSON(project)
}

func ReopenProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	project.Status = "active"
	database.DB.Save(&project)
	return c.JSON(project)
}

func getLoadNote(c *fiber.Ctx) (models.Laadbon, error) {
	id, err := c.ParamsInt("id")
	if err != nil {
		return models.Laadbon{}, fiber.NewError(fiber.StatusBadRequest, "Invalid laadbonnen ID")
	}
	var laadbon models.Laadbon
	if err := database.DB.Preload("Project").Preload("CupTypes").First(&laadbon, id).Error; err != nil {
		return models.Laadbon{}, fiber.NewError(fiber.StatusNotFound, "Laadbonnen not found")
	}
	return laadbon, nil
}

func GetLaadbonnen(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var laadbonnen []models.Laadbon
	database.DB.Where("project_id = ?", projectID).Preload("CupTypes").Find(&laadbonnen)
	return c.JSON(laadbonnen)
}

func CreateLoadNote(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var project models.Project
	if err := database.DB.First(&project, projectID).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Project not found")
	}
	var input struct {
		Date         string                  `json:"date"`
		PreparedBy   string                  `json:"prepared_by"`
		TotalPallets int                     `json:"total_pallets"`
		TotalBoxes   int                     `json:"total_boxes"`
		TransportBy  string                  `json:"transport_by"`
		CupTypes     []models.LaadbonCupType `json:"cup_types"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Date == "" {
		return fiber.NewError(fiber.StatusBadRequest, "Date is required")
	}
	if len(input.CupTypes) == 0 {
		return fiber.NewError(fiber.StatusBadRequest, "At least one cup type is required")
	}
	laadbon := models.Laadbon{
		ProjectID:    uint(projectID),
		Date:         input.Date,
		PreparedBy:   input.PreparedBy,
		TotalPallets: input.TotalPallets,
		TotalBoxes:   input.TotalBoxes,
		TransportBy:  input.TransportBy,
		Status:       "concept",
	}
	if err := database.DB.Create(&laadbon).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create laadbonnen")
	}
	for i := range input.CupTypes {
		input.CupTypes[i].LaadbonID = laadbon.ID
	}
	database.DB.Create(&input.CupTypes)
	database.DB.Preload("CupTypes").First(&laadbon, laadbon.ID)
	return c.Status(fiber.StatusCreated).JSON(laadbon)
}

func GetLoadNote(c *fiber.Ctx) error {
	laadbon, err := getLoadNote(c)
	if err != nil {
		return err
	}
	return c.JSON(laadbon)
}

func UpdateLoadNote(c *fiber.Ctx) error {
	laadbon, err := getLoadNote(c)
	if err != nil {
		return err
	}
	var input struct {
		Date         string                  `json:"date"`
		PreparedBy   string                  `json:"prepared_by"`
		TotalPallets int                     `json:"total_pallets"`
		TotalBoxes   int                     `json:"total_boxes"`
		TransportBy  string                  `json:"transport_by"`
		Status       string                  `json:"status"`
		CupTypes     []models.LaadbonCupType `json:"cup_types"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Date != "" {
		laadbon.Date = input.Date
	}
	if input.PreparedBy != "" {
		laadbon.PreparedBy = input.PreparedBy
	}
	if input.TotalPallets >= 0 {
		laadbon.TotalPallets = input.TotalPallets
	}
	if input.TotalBoxes >= 0 {
		laadbon.TotalBoxes = input.TotalBoxes
	}
	if input.TransportBy != "" {
		laadbon.TransportBy = input.TransportBy
	}
	if input.Status != "" {
		laadbon.Status = input.Status
	}
	if input.CupTypes != nil {
		database.DB.Where("laadbon_id = ?", laadbon.ID).Delete(&models.LaadbonCupType{})
		for i := range input.CupTypes {
			input.CupTypes[i].LaadbonID = laadbon.ID
		}
		if len(input.CupTypes) > 0 {
			database.DB.Create(&input.CupTypes)
		}
	}
	database.DB.Save(&laadbon)
	database.DB.Preload("CupTypes").First(&laadbon, laadbon.ID)
	return c.JSON(laadbon)
}

func DeleteLoadNote(c *fiber.Ctx) error {
	laadbon, err := getLoadNote(c)
	if err != nil {
		return err
	}
	database.DB.Delete(&laadbon)
	return c.SendStatus(fiber.StatusNoContent)
}

func getReturnNote(c *fiber.Ctx) (models.Retourbon, error) {
	id, err := c.ParamsInt("id")
	if err != nil {
		return models.Retourbon{}, fiber.NewError(fiber.StatusBadRequest, "Invalid return note ID")
	}
	var retourbon models.Retourbon
	if err := database.DB.Preload("Project").Preload("CupTypes").First(&retourbon, id).Error; err != nil {
		return models.Retourbon{}, fiber.NewError(fiber.StatusNotFound, "Return note not found")
	}
	return retourbon, nil
}

func GetRetourbonnen(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var retourbonnen []models.Retourbon
	database.DB.Where("project_id = ?", projectID).Preload("CupTypes").Find(&retourbonnen)
	return c.JSON(retourbonnen)
}

func CreateReturnNote(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var project models.Project
	if err := database.DB.First(&project, projectID).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Project not found")
	}
	var input struct {
		Date         string                    `json:"date"`
		CountedBy    string                    `json:"counted_by"`
		TotalPallets int                       `json:"total_pallets"`
		TotalBoxes   int                       `json:"total_boxes"`
		CupTypes     []models.RetourbonCupType `json:"cup_types"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	retourbon := models.Retourbon{
		ProjectID:    uint(projectID),
		Date:         input.Date,
		CountedBy:    input.CountedBy,
		TotalPallets: input.TotalPallets,
		TotalBoxes:   input.TotalBoxes,
		Status:       "concept",
	}
	if err := database.DB.Create(&retourbon).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create return note")
	}
	for i := range input.CupTypes {
		input.CupTypes[i].RetourbonID = retourbon.ID
	}
	if len(input.CupTypes) > 0 {
		database.DB.Create(&input.CupTypes)
	}
	database.DB.Preload("CupTypes").First(&retourbon, retourbon.ID)
	return c.Status(fiber.StatusCreated).JSON(retourbon)
}

func GetReturnNote(c *fiber.Ctx) error {
	retourbon, err := getReturnNote(c)
	if err != nil {
		return err
	}
	return c.JSON(retourbon)
}

func UpdateReturnNote(c *fiber.Ctx) error {
	retourbon, err := getReturnNote(c)
	if err != nil {
		return err
	}
	var input struct {
		Date         string                    `json:"date"`
		CountedBy    string                    `json:"counted_by"`
		TotalPallets int                       `json:"total_pallets"`
		TotalBoxes   int                       `json:"total_boxes"`
		Status       string                    `json:"status"`
		CupTypes     []models.RetourbonCupType `json:"cup_types"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Date != "" {
		retourbon.Date = input.Date
	}
	if input.CountedBy != "" {
		retourbon.CountedBy = input.CountedBy
	}
	if input.TotalPallets >= 0 {
		retourbon.TotalPallets = input.TotalPallets
	}
	if input.TotalBoxes >= 0 {
		retourbon.TotalBoxes = input.TotalBoxes
	}
	if input.Status != "" {
		retourbon.Status = input.Status
	}
	if input.CupTypes != nil {
		database.DB.Where("retourbon_id = ?", retourbon.ID).Delete(&models.RetourbonCupType{})
		for i := range input.CupTypes {
			input.CupTypes[i].RetourbonID = retourbon.ID
		}
		database.DB.Create(&input.CupTypes)
	}
	database.DB.Save(&retourbon)
	database.DB.Preload("CupTypes").First(&retourbon, retourbon.ID)
	return c.JSON(retourbon)
}

func DeleteReturnNote(c *fiber.Ctx) error {
	retourbon, err := getReturnNote(c)
	if err != nil {
		return err
	}
	database.DB.Select("CupTypes").Delete(&retourbon)
	return c.SendStatus(fiber.StatusNoContent)
}

func getWashReport(c *fiber.Ctx) (models.Wasrapport, error) {
	id, err := c.ParamsInt("id")
	if err != nil {
		return models.Wasrapport{}, fiber.NewError(fiber.StatusBadRequest, "Invalid wash report ID")
	}
	var wasrapport models.Wasrapport
	if err := database.DB.Preload("Project").Preload("CupRows").First(&wasrapport, id).Error; err != nil {
		return models.Wasrapport{}, fiber.NewError(fiber.StatusNotFound, "Wash report not found")
	}
	return wasrapport, nil
}

func GetWasrapporten(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var wasrapporten []models.Wasrapport
	database.DB.Where("project_id = ?", projectID).Preload("CupRows").Find(&wasrapporten)
	return c.JSON(wasrapporten)
}

func CreateWashReport(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var project models.Project
	if err := database.DB.First(&project, projectID).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Project not found")
	}
	var input struct {
		Date      string                    `json:"date"`
		CountedBy string                    `json:"counted_by"`
		CupRows   []models.WasrapportCupRow `json:"cup_rows"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	wasrapport := models.Wasrapport{
		ProjectID: uint(projectID),
		Date:      input.Date,
		CountedBy: input.CountedBy,
		Status:    "concept",
	}
	if err := database.DB.Create(&wasrapport).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create wash report")
	}
	for i := range input.CupRows {
		input.CupRows[i].WasrapportID = wasrapport.ID
	}
	if len(input.CupRows) > 0 {
		database.DB.Create(&input.CupRows)
	}
	database.DB.Preload("CupRows").First(&wasrapport, wasrapport.ID)
	return c.Status(fiber.StatusCreated).JSON(wasrapport)
}

func GetWashReport(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	return c.JSON(wasrapport)
}

func UpdateWashReport(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	var input struct {
		Date      string                    `json:"date"`
		CountedBy string                    `json:"counted_by"`
		Status    string                    `json:"status"`
		CupRows   []models.WasrapportCupRow `json:"cup_rows"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Date != "" {
		wasrapport.Date = input.Date
	}
	if input.CountedBy != "" {
		wasrapport.CountedBy = input.CountedBy
	}
	if input.Status != "" {
		wasrapport.Status = input.Status
	}
	if input.CupRows != nil {
		database.DB.Where("wasrapport_id = ?", wasrapport.ID).Delete(&models.WasrapportCupRow{})
		for i := range input.CupRows {
			input.CupRows[i].WasrapportID = wasrapport.ID
		}
		database.DB.Create(&input.CupRows)
	}
	database.DB.Save(&wasrapport)
	database.DB.Preload("CupRows").First(&wasrapport, wasrapport.ID)
	return c.JSON(wasrapport)
}

func DeleteWashReport(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	database.DB.Select("CupRows").Delete(&wasrapport)
	return c.SendStatus(fiber.StatusNoContent)
}

func FinishWashReport(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	wasrapport.Status = "voltooid"
	database.DB.Save(&wasrapport)
	return c.JSON(wasrapport)
}

func GetCupTypes(c *fiber.Ctx) error {
	var cupTypen []models.CupType
	database.DB.Find(&cupTypen)
	return c.JSON(cupTypen)
}

func CreateCupType(c *fiber.Ctx) error {
	var input struct {
		Name         string `json:"name"`
		CupsPerBox   int    `json:"cups_per_box"`
		CupsPerStack int    `json:"cups_per_stack"`
		StacksPerBox int    `json:"stacks_per_box"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Name == "" {
		return fiber.NewError(fiber.StatusBadRequest, "Name is required")
	}
	cupType := models.CupType{
		Name:         input.Name,
		CupsPerBox:   input.CupsPerBox,
		CupsPerStack: input.CupsPerStack,
		StacksPerBox: input.StacksPerBox,
	}
	if err := database.DB.Create(&cupType).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create cup type")
	}
	return c.Status(fiber.StatusCreated).JSON(cupType)
}

func GetCupType(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid ID")
	}
	var cupType models.CupType
	if err := database.DB.First(&cupType, id).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Cup type not found")
	}
	return c.JSON(cupType)
}

func UpdateCupType(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid ID")
	}
	var cupType models.CupType
	if err := database.DB.First(&cupType, id).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Cup type not found")
	}
	var input struct {
		Name         string `json:"name"`
		CupsPerBox   int    `json:"cups_per_box"`
		CupsPerStack int    `json:"cups_per_stack"`
		StacksPerBox int    `json:"stacks_per_box"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.Name != "" {
		cupType.Name = input.Name
	}
	if input.CupsPerBox > 0 {
		cupType.CupsPerBox = input.CupsPerBox
	}
	if input.CupsPerStack > 0 {
		cupType.CupsPerStack = input.CupsPerStack
	}
	if input.StacksPerBox > 0 {
		cupType.StacksPerBox = input.StacksPerBox
	}
	database.DB.Save(&cupType)
	return c.JSON(cupType)
}

func DeleteCupType(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid ID")
	}
	var cupType models.CupType
	if err := database.DB.First(&cupType, id).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Cup type not found")
	}
	var count int64
	database.DB.Model(&models.Laadbon{}).Where("cup_type = ?", cupType.Name).Count(&count)
	if count > 0 {
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in laadbonnens and cannot be deleted")
	}
	database.DB.Model(&models.RetourbonCupType{}).Where("name = ?", cupType.Name).Count(&count)
	if count > 0 {
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in retourbonnen and cannot be deleted")
	}
	database.DB.Model(&models.WasrapportCupRow{}).Where("cup_type = ?", cupType.Name).Count(&count)
	if count > 0 {
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in wasrapporten and cannot be deleted")
	}
	database.DB.Delete(&cupType)
	return c.SendStatus(fiber.StatusNoContent)
}

func UploadPhoto(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	entityType := c.FormValue("entity_type")
	entityIDStr := c.FormValue("entity_id")
	if entityType == "" || entityIDStr == "" {
		return fiber.NewError(fiber.StatusBadRequest, "entity_type and entity_id are required")
	}
	entityID, _ := strconv.ParseUint(entityIDStr, 10, 64)
	palletNumStr := c.FormValue("pallet_number")
	palletNumber, _ := strconv.Atoi(palletNumStr)
	file, err := c.FormFile("photo")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "No photo found")
	}
	src, err := file.Open()
	if err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to open file")
	}
	defer src.Close()
	data, err := io.ReadAll(src)
	if err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to read file")
	}
	picture := models.Picture{
		ProjectID:    uint(projectID),
		EntityType:   entityType,
		EntityID:     uint(entityID),
		PalletNumber: palletNumber,
		Data:         data,
		ContentType:  file.Header.Get("Content-Type"),
	}
	if err := database.DB.Create(&picture).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to save photo")
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"id":            picture.ID,
		"project_id":    picture.ProjectID,
		"entity_type":   picture.EntityType,
		"entity_id":     picture.EntityID,
		"pallet_number": picture.PalletNumber,
		"content_type":  picture.ContentType,
		"created_at":    picture.CreatedAt,
	})
}

func GetPhotos(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var pictures []models.Picture
	query := database.DB.Where("project_id = ?", projectID)
	if et := c.Query("entity_type"); et != "" {
		query = query.Where("entity_type = ?", et)
	}
	if ei := c.Query("entity_id"); ei != "" {
		query = query.Where("entity_id = ?", ei)
	}
	query.Find(&pictures)
	var result []fiber.Map
	for _, f := range pictures {
		result = append(result, fiber.Map{
			"id":            f.ID,
			"project_id":    f.ProjectID,
			"entity_type":   f.EntityType,
			"entity_id":     f.EntityID,
			"pallet_number": f.PalletNumber,
			"content_type":  f.ContentType,
			"created_at":    f.CreatedAt,
		})
	}
	return c.JSON(result)
}

func GetPhoto(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	photoID, err := c.ParamsInt("photoId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid photo ID")
	}
	var picture models.Picture
	if err := database.DB.Where("id = ? AND project_id = ?", photoID, projectID).First(&picture).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	c.Set("Content-Type", picture.ContentType)
	return c.Send(picture.Data)
}

func DeletePhoto(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	photoID, err := c.ParamsInt("photoId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid photo ID")
	}
	result := database.DB.Where("id = ? AND project_id = ?", photoID, projectID).Delete(&models.Picture{})
	if result.RowsAffected == 0 {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	return c.SendStatus(fiber.StatusNoContent)
}

type WashReportWithGroups struct {
	ID           uint                      `json:"id"`
	ProjectID    uint                      `json:"project_id"`
	Date         string                    `json:"date"`
	CountedBy    string                    `json:"counted_by"`
	Status       string                    `json:"status"`
	CreatedAt    time.Time                 `json:"created_at"`
	UpdatedAt    time.Time                 `json:"updated_at"`
	CleanRows    []models.WasrapportCupRow `json:"clean_rows"`
	RejectedRows []models.WasrapportCupRow `json:"rejected_rows"`
	RewashRows   []models.WasrapportCupRow `json:"rewash_rows"`
}

func GetWashReportWithGroups(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	var clean, rejected, rewash []models.WasrapportCupRow
	for _, row := range wasrapport.CupRows {
		switch row.Category {
		case "clean":
			clean = append(clean, row)
		case "rejected":
			rejected = append(rejected, row)
		case "rewash":
			rewash = append(rewash, row)
		}
	}
	return c.JSON(WashReportWithGroups{
		ID:           wasrapport.ID,
		ProjectID:    wasrapport.ProjectID,
		Date:         wasrapport.Date,
		CountedBy:    wasrapport.CountedBy,
		Status:       wasrapport.Status,
		CreatedAt:    wasrapport.CreatedAt,
		UpdatedAt:    wasrapport.UpdatedAt,
		CleanRows:    clean,
		RejectedRows: rejected,
		RewashRows:   rewash,
	})
}

func GetWasrapportenWithGroups(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var wasrapporten []models.Wasrapport
	database.DB.Where("project_id = ?", projectID).Preload("CupRows").Find(&wasrapporten)
	var result []WashReportWithGroups
	for _, wr := range wasrapporten {
		var clean, rejected, rewash []models.WasrapportCupRow
		for _, row := range wr.CupRows {
			switch row.Category {
			case "clean":
				clean = append(clean, row)
			case "rejected":
				rejected = append(rejected, row)
			case "rewash":
				rewash = append(rewash, row)
			}
		}
		result = append(result, WashReportWithGroups{
			ID:           wr.ID,
			ProjectID:    wr.ProjectID,
			Date:         wr.Date,
			CountedBy:    wr.CountedBy,
			Status:       wr.Status,
			CreatedAt:    wr.CreatedAt,
			UpdatedAt:    wr.UpdatedAt,
			CleanRows:    clean,
			RejectedRows: rejected,
			RewashRows:   rewash,
		})
	}
	return c.JSON(result)
}

func UploadCupTypePhoto(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid ID")
	}
	var cupType models.CupType
	if err := database.DB.First(&cupType, id).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Cup type not found")
	}
	field := c.Params("field")
	if field != "cup" && field != "box" {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid field. Use 'cup' or 'box'")
	}
	file, err := c.FormFile("photo")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "No photo found")
	}
	src, err := file.Open()
	if err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to open file")
	}
	defer src.Close()
	data, err := io.ReadAll(src)
	if err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to read file")
	}
	picture := models.Picture{
		ProjectID:   0,
		EntityType:  "cup_" + field,
		EntityID:    cupType.ID,
		Data:        data,
		ContentType: file.Header.Get("Content-Type"),
	}
	database.DB.Create(&picture)
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"id":           picture.ID,
		"entity_type":  picture.EntityType,
		"entity_id":    picture.EntityID,
		"content_type": picture.ContentType,
	})
}

func GetCupTypePhotos(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid ID")
	}
	field := c.Params("field")
	if field != "cup" && field != "box" {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid field. Use 'cup' or 'box'")
	}
	var picture models.Picture
	if err := database.DB.Where("entity_type = ? AND entity_id = ?", "cup_"+field, id).First(&picture).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	c.Set("Content-Type", picture.ContentType)
	return c.Send(picture.Data)
}
