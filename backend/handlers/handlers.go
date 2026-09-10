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
	if err := database.DB.Preload("LoadNotes").Preload("ReturnNotes").Preload("WashReports").First(&project, id).Error; err != nil {
		return models.Project{}, fiber.NewError(fiber.StatusNotFound, "Project not found")
	}
	return project, nil
}

func GetProjects(c *fiber.Ctx) error {
	var projects []models.Project
	database.DB.Preload("LoadNotes").Preload("ReturnNotes").Preload("WashReports").Find(&projects)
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
	project := models.Project{Name: input.Name, Status: "bezig"}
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
	var loadNotes, returnNotes, washReports, photos int64
	database.DB.Model(&models.Laadbon{}).Where("project_id = ?", project.ID).Count(&loadNotes)
	database.DB.Model(&models.Retourbon{}).Where("project_id = ?", project.ID).Count(&returnNotes)
	database.DB.Model(&models.Wasrapport{}).Where("project_id = ?", project.ID).Count(&washReports)
	database.DB.Model(&models.Foto{}).Where("project_id = ?", project.ID).Count(&photos)
	if loadNotes > 0 || returnNotes > 0 || washReports > 0 || photos > 0 {
		return fiber.NewError(fiber.StatusConflict, "Project kan niet worden verwijderd zolang er nog bonnen, rapporten of foto's bestaan")
	}
	database.DB.Delete(&project)
	return c.SendStatus(fiber.StatusNoContent)
}

func CompleteProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	project.Status = "afgerond"
	database.DB.Save(&project)
	return c.JSON(project)
}

func ReopenProject(c *fiber.Ctx) error {
	project, err := getProject(c)
	if err != nil {
		return err
	}
	project.Status = "bezig"
	database.DB.Save(&project)
	return c.JSON(project)
}

func getLoadNote(c *fiber.Ctx) (models.Laadbon, error) {
	id, err := c.ParamsInt("id")
	if err != nil {
		return models.Laadbon{}, fiber.NewError(fiber.StatusBadRequest, "Invalid load note ID")
	}
	var laadbon models.Laadbon
	if err := database.DB.Preload("Project").First(&laadbon, id).Error; err != nil {
		return models.Laadbon{}, fiber.NewError(fiber.StatusNotFound, "Load note not found")
	}
	return laadbon, nil
}

func GetLoadNotes(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var laadbonnen []models.Laadbon
	database.DB.Where("project_id = ?", projectID).Find(&laadbonnen)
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
		CupType    string `json:"cup_type"`
		BoxCount   int    `json:"box_count"`
		CupsPerBox int    `json:"cups_per_box"`
		Company    string `json:"company"`
		Date       string `json:"date"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	laadbon := models.Laadbon{
		ProjectID:  uint(projectID),
		CupType:    input.CupType,
		BoxCount:   input.BoxCount,
		CupsPerBox: input.CupsPerBox,
		Company:    input.Company,
		Date:       input.Date,
		Status:     "concept",
	}
	if err := database.DB.Create(&laadbon).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to create load note")
	}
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
		CupType    string `json:"cup_type"`
		BoxCount   int    `json:"box_count"`
		CupsPerBox int    `json:"cups_per_box"`
		Company    string `json:"company"`
		Date       string `json:"date"`
	}
	if err := c.BodyParser(&input); err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid input")
	}
	if input.CupType != "" {
		laadbon.CupType = input.CupType
	}
	if input.BoxCount > 0 {
		laadbon.BoxCount = input.BoxCount
	}
	if input.CupsPerBox > 0 {
		laadbon.CupsPerBox = input.CupsPerBox
	}
	if input.Company != "" {
		laadbon.Company = input.Company
	}
	if input.Date != "" {
		laadbon.Date = input.Date
	}
	database.DB.Save(&laadbon)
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

func GetReturnNotes(c *fiber.Ctx) error {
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
		TotalCups    int                       `json:"total_cups"`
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
		TotalCups:    input.TotalCups,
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
		TotalCups    int                       `json:"total_cups"`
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
	if input.TotalPallets > 0 {
		retourbon.TotalPallets = input.TotalPallets
	}
	if input.TotalCups > 0 {
		retourbon.TotalCups = input.TotalCups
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

func GetWashReports(c *fiber.Ctx) error {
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
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in load notes and cannot be deleted")
	}
	database.DB.Model(&models.RetourbonCupType{}).Where("name = ?", cupType.Name).Count(&count)
	if count > 0 {
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in return notes and cannot be deleted")
	}
	database.DB.Model(&models.WasrapportCupRow{}).Where("cup_type = ?", cupType.Name).Count(&count)
	if count > 0 {
		return fiber.NewError(fiber.StatusConflict, "This cup type is used in wash reports and cannot be deleted")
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
	foto := models.Foto{
		ProjectID:    uint(projectID),
		EntityType:   entityType,
		EntityID:     uint(entityID),
		PalletNumber: palletNumber,
		Data:         data,
		ContentType:  file.Header.Get("Content-Type"),
	}
	if err := database.DB.Create(&foto).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Failed to save photo")
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"id":            foto.ID,
		"project_id":    foto.ProjectID,
		"entity_type":   foto.EntityType,
		"entity_id":     foto.EntityID,
		"pallet_number": foto.PalletNumber,
		"content_type":  foto.ContentType,
		"created_at":    foto.CreatedAt,
	})
}

func GetPhotos(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var fotos []models.Foto
	query := database.DB.Where("project_id = ?", projectID)
	if et := c.Query("entity_type"); et != "" {
		query = query.Where("entity_type = ?", et)
	}
	if ei := c.Query("entity_id"); ei != "" {
		query = query.Where("entity_id = ?", ei)
	}
	query.Find(&fotos)
	var result []fiber.Map
	for _, f := range fotos {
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
	var foto models.Foto
	if err := database.DB.Where("id = ? AND project_id = ?", photoID, projectID).First(&foto).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	c.Set("Content-Type", foto.ContentType)
	return c.Send(foto.Data)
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
	result := database.DB.Where("id = ? AND project_id = ?", photoID, projectID).Delete(&models.Foto{})
	if result.RowsAffected == 0 {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	return c.SendStatus(fiber.StatusNoContent)
}

type WashReportWithGroups struct {
	ID             uint                      `json:"id"`
	ProjectID      uint                      `json:"project_id"`
	Date           string                    `json:"date"`
	CountedBy      string                    `json:"counted_by"`
	Status         string                    `json:"status"`
	CreatedAt      time.Time                 `json:"created_at"`
	UpdatedAt      time.Time                 `json:"updated_at"`
	CleanRows      []models.WasrapportCupRow `json:"clean_rows"`
	BrokenRows     []models.WasrapportCupRow `json:"broken_rows"`
	HandWashedRows []models.WasrapportCupRow `json:"hand_washed_rows"`
}

func GetWashReportWithGroups(c *fiber.Ctx) error {
	wasrapport, err := getWashReport(c)
	if err != nil {
		return err
	}
	var clean, broken, handWashed []models.WasrapportCupRow
	for _, row := range wasrapport.CupRows {
		switch row.Category {
		case "proper":
			clean = append(clean, row)
		case "afkeur":
			broken = append(broken, row)
		case "handwas":
			handWashed = append(handWashed, row)
		}
	}
	return c.JSON(WashReportWithGroups{
		ID:             wasrapport.ID,
		ProjectID:      wasrapport.ProjectID,
		Date:           wasrapport.Date,
		CountedBy:      wasrapport.CountedBy,
		Status:         wasrapport.Status,
		CreatedAt:      wasrapport.CreatedAt,
		UpdatedAt:      wasrapport.UpdatedAt,
		CleanRows:      clean,
		BrokenRows:     broken,
		HandWashedRows: handWashed,
	})
}

func GetWashReportsWithGroups(c *fiber.Ctx) error {
	projectID, err := c.ParamsInt("projectId")
	if err != nil {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid project ID")
	}
	var wasrapporten []models.Wasrapport
	database.DB.Where("project_id = ?", projectID).Preload("CupRows").Find(&wasrapporten)
	var result []WashReportWithGroups
	for _, wr := range wasrapporten {
		var clean, broken, handWashed []models.WasrapportCupRow
		for _, row := range wr.CupRows {
			switch row.Category {
			case "proper":
				clean = append(clean, row)
			case "afkeur":
				broken = append(broken, row)
			case "handwas":
				handWashed = append(handWashed, row)
			}
		}
		result = append(result, WashReportWithGroups{
			ID:             wr.ID,
			ProjectID:      wr.ProjectID,
			Date:           wr.Date,
			CountedBy:      wr.CountedBy,
			Status:         wr.Status,
			CreatedAt:      wr.CreatedAt,
			UpdatedAt:      wr.UpdatedAt,
			CleanRows:      clean,
			BrokenRows:     broken,
			HandWashedRows: handWashed,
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
	foto := models.Foto{
		ProjectID:   0,
		EntityType:  "cup_" + field,
		EntityID:    cupType.ID,
		Data:        data,
		ContentType: file.Header.Get("Content-Type"),
	}
	database.DB.Create(&foto)
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"id":           foto.ID,
		"entity_type":  foto.EntityType,
		"entity_id":    foto.EntityID,
		"content_type": foto.ContentType,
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
	var foto models.Foto
	if err := database.DB.Where("entity_type = ? AND entity_id = ?", "cup_"+field, id).First(&foto).Error; err != nil {
		return fiber.NewError(fiber.StatusNotFound, "Photo not found")
	}
	c.Set("Content-Type", foto.ContentType)
	return c.Send(foto.Data)
}
