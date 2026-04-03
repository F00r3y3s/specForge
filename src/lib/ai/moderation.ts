import OpenAI from "openai";
import { auditLog } from "@/lib/security/audit";

const openai = new OpenAI(); // Automatically uses process.env.OPENAI_API_KEY

export async function moderateContent(text: string, userId: string, targetType: string): Promise<{ flagged: boolean, flagCategories: string[] }> {
  try {
    // Implement fail-open timeout for Synchronous Moderation block
    const timeoutPromise = new Promise((resolve, reject) => 
      setTimeout(() => reject(new Error('Moderation timeout')), 2000)
    );

    const moderationPromise = openai.moderations.create({
      input: text,
      model: "text-moderation-latest"
    });

    const response = await Promise.race([moderationPromise, timeoutPromise]) as any;
    
    if (!response || !response.results) {
      throw new Error('Invalid response from moderation API');
    }

    const result = response.results[0];
    const flagCategories: string[] = [];
    
    if (result.flagged) {
      for (const [category, isFlagged] of Object.entries(result.categories)) {
        if (isFlagged) {
          flagCategories.push(category);
        }
      }
      
      // Inline block hit: record audit event out of the main thread queue via Inngest
      await auditLog({
        action: 'CONTENT_BLOCKED',
        userId,
        targetType,
        metadata: JSON.stringify({ categories: flagCategories }),
      });
    }
    
    return { flagged: result.flagged, flagCategories };
  } catch (error) {
    console.error("Moderation API Error (Fail-Open triggered):", error);
    
    await auditLog({
      action: 'MODERATION_FAILED_OPEN',
      userId,
      targetType,
      metadata: JSON.stringify({ error: (error as Error).message }),
    });

    // FAIL-OPEN behavior with background strike logging for api timeouts
    return { flagged: false, flagCategories: ['openai_api_timeout'] };
  }
}
