from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import google.generativeai as genai
from utils.key_manager import configure_genai

load_dotenv()

LLM_MODEL = os.getenv("LLM_MODEL", "gemini-2.5-flash")

router = APIRouter()

class InviteRequest(BaseModel):
    job_title: str
    freelancer_name: str
    skills_match: list
    additional_context: str = ""

class ContractRequest(BaseModel):
    job_title: str
    job_description: str
    budget_min: float
    budget_max: float
    currency: str
    deadline: str
    freelancer_name: str

configure_genai()
model = genai.GenerativeModel(LLM_MODEL)

@router.post("/generate/invite")
async def generate_invite(request: InviteRequest):
    try:
        skills_str = ", ".join(request.skills_match)
        prompt = f"""
        Bạn là một chuyên gia tuyển dụng (HR). 
        Nhiệm vụ: Viết một tin nhắn mời chào (Invitation Message) chuyên nghiệp, cá nhân hóa để mời Freelancer tham gia dự án.

        Thông tin đầu vào:
        - Tên Freelancer: {request.freelancer_name}
        - Tên dự án: {request.job_title}
        - Kỹ năng khớp (Matching skills): {skills_str}
        - Ngữ cảnh bổ sung: {request.additional_context}

        Yêu cầu tin nhắn:
        1. Lời chào trang trọng nhưng thân thiện (VD: Kính gửi anh/chị [Name]).
        2. Nêu bật lý do tại sao ứng viên này được chọn (Dựa trên kỹ năng {skills_str}).
        3. Khơi gợi sự hứng thú với dự án.
        4. Ngôn ngữ: Tiếng Việt chuyên nghiệp.
        5. Độ dài: Tầm 100-150 từ.

        Định dạng trả về: Chỉ trả về nội dung tin nhắn, không có text thừa.
        """
        
        response = model.generate_content(prompt)
        return {"status": "success", "message": response.text.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate/contract")
async def generate_contract(request: ContractRequest):
    try:
        prompt = f"""
        Bạn là một chuyên gia soạn thảo hợp đồng kinh tế.
        Nhiệm vụ: Tạo một bản thảo hợp đồng (Contract Draft) cơ bản giữa Client và Freelancer.

        Thông tin dự án:
        - Dự án: {request.job_title}
        - Mô tả: {request.job_description}
        - Ngân sách: {request.budget_min} - {request.budget_max} {request.currency}
        - Freelancer: {request.freelancer_name}
        - Thời hạn (Deadline): {request.deadline}

        Yêu cầu bản thảo hợp đồng (Markdown format):
        1. Tiêu đề: CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM (Dàn bài chuẩn).
        2. Các điều khoản chính:
           - Điều 1: Nội dung công việc (Scope of work).
           - Điều 2: Thời hạn thực hiện.
           - Điều 3: Giá trị hợp đồng và Phương thức thanh toán (Milestones).
           - Điều 4: Quyền và Nghĩa vụ của mỗi bên.
           - Điều 5: Điều khoản bảo mật và Sở hữu trí tuệ.
        3. Ngôn ngữ: Tiếng Việt pháp lý chuyên nghiệp.

        Định dạng trả về: Chỉ trả về nội dung Markdown của hợp đồng.
        """
        
        response = model.generate_content(prompt)
        return {"status": "success", "contract_terms": response.text.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
