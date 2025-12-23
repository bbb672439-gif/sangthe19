
import { GoogleGenAI, Type } from "@google/genai";
import { StoryNode } from "../types";

export const generateNextNode = async (
  title: string,
  genre: string,
  context: string,
  requirements: string[],
  originalContent: string,
  userInput?: string,
  wordCount: number = 300,
  isNsfw: boolean = false,
  lockedTags: string[] = []
): Promise<StoryNode> => {
  const savedKeys = localStorage.getItem('user_api_keys');
  let finalApiKey: string | undefined;

  if (savedKeys) {
    try {
      const keys = JSON.parse(savedKeys);
      if (Array.isArray(keys) && keys.length > 0) {
        finalApiKey = keys[Math.floor(Math.random() * keys.length)];
      }
    } catch (e) {
      console.error("Error parsing keys", e);
    }
  }

  if (!finalApiKey) {
    finalApiKey = localStorage.getItem('user_api_key') || process.env.API_KEY;
  }

  if (!finalApiKey) {
    throw new Error("Không tìm thấy API Key.");
  }

  const ai = new GoogleGenAI({ apiKey: finalApiKey });
  
  const nsfwInstruction = isNsfw 
    ? `BẮT BUỘC (NSFW ENABLED): Viết một cách trần trụi, trực diện và không che đậy bất kỳ chi tiết nhạy cảm nào. 
       Mô tả sâu sắc các cảm giác nhục dục, các hành động gợi dục và sự quyến rũ táo bạo. 
       KHÔNG sử dụng các từ ngữ ẩn dụ né tránh hay nói giảm nói tránh. 
       Hãy để văn phong trở nên mãnh liệt, kích thích và đầy nhục cảm theo phong cách Sensual Dark.`
    : `Nội dung SFW: Tuyệt đối không mô tả các hành động tình dục trực diện. 
       Tập trung vào sự lãng mạn u tối, không khí huyền bí và chiều sâu tâm lý của nhân vật.`;

  const lockedMoodsInstruction = lockedTags.length > 0 
    ? `CÁC TÂM TRẠNG CỐ ĐỊNH (PHẢI CÓ TRONG KẾT QUẢ): ${lockedTags.join(", ")}. 
       Bạn phải duy trì những tâm trạng này trong phần "mood" và có thể thêm tối đa 1-2 tag mới phù hợp với diễn biến.`
    : `Tự do đề xuất tâm trạng phù hợp cho chương này.`;

  const prompt = `
    Bạn là một cộng sự viết tiểu thuyết chuyên nghiệp với phong cách Sensual Dark. 
    Nhiệm vụ của bạn là tiếp nối chương truyện dựa trên ý tưởng của người dùng.

    THÔNG SỐ SÁNG TÁC:
    - Yêu cầu sáng tác: ${requirements.join(", ") || "Viết mượt mà, văn chương"}
    - Nội dung cốt lõi/nguyên tác: ${originalContent}
    - Chế độ nội dung: ${isNsfw ? "NSFW (NGƯỜI LỚN - CẤP ĐỘ CAO NHẤT)" : "SẠCH (SFW)"}
    
    TÌNH TIẾT ĐANG DIỄN RA:
    - Đoạn trước: ${context}
    
    HÀNH ĐỘNG/Ý TƯỞNG TIẾP THEO CỦA NGƯỜI DÙNG:
    "${userInput || "Bắt đầu chương đầu tiên dựa trên nội dung gốc."}"
    
    YÊU CẦU CỤ THỂ:
    1. Viết tiếp đúng khoảng ${wordCount} từ tiếng Việt. Đây là mốc độ dài bắt buộc.
    2. ${nsfwInstruction}
    3. Văn phong phải chuyên nghiệp, giàu hình ảnh, bám sát ý tưởng của người dùng.
    4. Kết thúc đoạn văn phải gợi mở nhưng không được tự đưa ra các lựa chọn hay quyết định thay cho người dùng.
    5. Cung cấp mô tả hình ảnh (English) cho cảnh này để minh họa.
    6. "mood" TRẢ VỀ PHẢI LÀ TIẾNG VIỆT. ${lockedMoodsInstruction}
    
    TRẢ VỀ JSON THEO CẤU TRÚC:
    {
      "id": "string",
      "content": "nội dung đoạn văn",
      "imageDescription": "mô tả hình ảnh",
      "mood": "tâm trạng chủ đạo bằng tiếng Việt"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            content: { type: Type.STRING },
            imageDescription: { type: Type.STRING },
            mood: { type: Type.STRING }
          },
          required: ["id", "content", "imageDescription", "mood"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("AI Error:", error);
    return {
      id: "error-" + Date.now(),
      content: "Dòng chảy sáng tạo bị gián đoạn. Hãy thử nhập lại ý tưởng của bạn hoặc kiểm tra cài đặt NSFW nếu nội dung quá nhạy cảm với bộ lọc của AI.",
      imageDescription: "Dark abstract flow",
      mood: lockedTags.length > 0 ? lockedTags.join(", ") : "Trầm lắng"
    };
  }
};
