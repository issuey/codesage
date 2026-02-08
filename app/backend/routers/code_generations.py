import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.code_generations import Code_generationsService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/code_generations", tags=["code_generations"])


# ---------- Pydantic Schemas ----------
class Code_generationsData(BaseModel):
    """Entity data schema (for create/update)"""
    description: str
    model: str
    generated_code: str
    language: str = None
    created_at: Optional[datetime] = None


class Code_generationsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    description: Optional[str] = None
    model: Optional[str] = None
    generated_code: Optional[str] = None
    language: Optional[str] = None
    created_at: Optional[datetime] = None


class Code_generationsResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    description: str
    model: str
    generated_code: str
    language: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Code_generationsListResponse(BaseModel):
    """List response schema"""
    items: List[Code_generationsResponse]
    total: int
    skip: int
    limit: int


class Code_generationsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Code_generationsData]


class Code_generationsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Code_generationsUpdateData


class Code_generationsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Code_generationsBatchUpdateItem]


class Code_generationsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Code_generationsListResponse)
async def query_code_generationss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query code_generationss with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying code_generationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Code_generationsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")
        
        result = await service.get_list(
            skip=skip, 
            limit=limit,
            query_dict=query_dict,
            sort=sort,
            user_id=str(current_user.id),
        )
        logger.debug(f"Found {result['total']} code_generationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying code_generationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Code_generationsListResponse)
async def query_code_generationss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query code_generationss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying code_generationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Code_generationsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")

        result = await service.get_list(
            skip=skip,
            limit=limit,
            query_dict=query_dict,
            sort=sort
        )
        logger.debug(f"Found {result['total']} code_generationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying code_generationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Code_generationsResponse)
async def get_code_generations(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single code_generations by ID (user can only see their own records)"""
    logger.debug(f"Fetching code_generations with id: {id}, fields={fields}")
    
    service = Code_generationsService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Code_generations with id {id} not found")
            raise HTTPException(status_code=404, detail="Code_generations not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching code_generations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Code_generationsResponse, status_code=201)
async def create_code_generations(
    data: Code_generationsData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new code_generations"""
    logger.debug(f"Creating new code_generations with data: {data}")
    
    service = Code_generationsService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create code_generations")
        
        logger.info(f"Code_generations created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating code_generations: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating code_generations: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Code_generationsResponse], status_code=201)
async def create_code_generationss_batch(
    request: Code_generationsBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple code_generationss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} code_generationss")
    
    service = Code_generationsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} code_generationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Code_generationsResponse])
async def update_code_generationss_batch(
    request: Code_generationsBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple code_generationss in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} code_generationss")
    
    service = Code_generationsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} code_generationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Code_generationsResponse)
async def update_code_generations(
    id: int,
    data: Code_generationsUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing code_generations (requires ownership)"""
    logger.debug(f"Updating code_generations {id} with data: {data}")

    service = Code_generationsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Code_generations with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Code_generations not found")
        
        logger.info(f"Code_generations {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating code_generations {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating code_generations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_code_generationss_batch(
    request: Code_generationsBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple code_generationss by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} code_generationss")
    
    service = Code_generationsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} code_generationss successfully")
        return {"message": f"Successfully deleted {deleted_count} code_generationss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_code_generations(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single code_generations by ID (requires ownership)"""
    logger.debug(f"Deleting code_generations with id: {id}")
    
    service = Code_generationsService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Code_generations with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Code_generations not found")
        
        logger.info(f"Code_generations {id} deleted successfully")
        return {"message": "Code_generations deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting code_generations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")