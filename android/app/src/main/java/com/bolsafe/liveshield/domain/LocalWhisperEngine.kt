package com.bolsafe.liveshield.domain

enum class WhisperRisk(val rank: Int, val label: String) {
    LOW(0, "Low"),
    MEDIUM(1, "Medium"),
    HIGH(2, "High"),
    CRITICAL(3, "Critical");

    companion object {
        fun fromString(raw: String): WhisperRisk = when (raw.trim().lowercase()) {
            "critical" -> CRITICAL
            "high" -> HIGH
            "medium" -> MEDIUM
            else -> LOW
        }

        fun max(a: WhisperRisk, b: WhisperRisk): WhisperRisk =
            if (a.rank >= b.rank) a else b
    }
}

data class WhisperSignal(
    val risk: WhisperRisk,
    val detectedPattern: String,
    val tactic: String,
    val explanation: String,
    val suggestedReply: String,
)

/**
 * Instant on-device keyword & regex check so warnings appear immediately
 * even if network latency is high. Merged monotonically with server /api/whisper/analyse.
 */
object LocalWhisperEngine {

    private data class Rule(
        val risk: WhisperRisk,
        val patternName: String,
        val tactic: String,
        val explanation: String,
        val suggestedReply: String,
        val regex: Regex,
    )

    private val rules = listOf(
        Rule(
            risk = WhisperRisk.CRITICAL,
            patternName = "Digital arrest & payment demand",
            tactic = "Authority + Money Transfer",
            explanation = "Caller claims police/CBI authority and demands immediate transfer.",
            suggestedReply = "Police and RBI never ask for verification money. I am hanging up.",
            regex = Regex("""(digital arrest|verification account|transfer rs|rbi account)""", RegexOption.IGNORE_CASE),
        ),
        Rule(
            risk = WhisperRisk.HIGH,
            patternName = "Isolation tactic detected",
            tactic = "Isolation / Secrecy",
            explanation = "Caller is telling you not to tell family or not to disconnect.",
            suggestedReply = "I never stay on secret calls. I am calling my family now.",
            regex = Regex("""(do not tell|don't tell|do not disconnect|confidential|secret)""", RegexOption.IGNORE_CASE),
        ),
        Rule(
            risk = WhisperRisk.HIGH,
            patternName = "OTP / Remote access request",
            tactic = "Credential / Screen Theft",
            explanation = "Caller is asking for an OTP, PIN, or remote screen-sharing app.",
            suggestedReply = "I do not share OTPs, PINs, or install apps on phone calls.",
            regex = Regex("""(otp|upi pin|anydesk|teamviewer|quicksupport)""", RegexOption.IGNORE_CASE),
        ),
        Rule(
            risk = WhisperRisk.MEDIUM,
            patternName = "Authority impersonation",
            tactic = "Authority Pressure",
            explanation = "Caller claims to be Crime Branch, CBI, TRAI, or Customs.",
            suggestedReply = "I will verify this by calling the official number myself.",
            regex = Regex("""(crime branch|cbi|mumbai police|trai|customs|warrant)""", RegexOption.IGNORE_CASE),
        ),
    )

    fun evaluate(windowText: String, currentRisk: WhisperRisk): WhisperSignal {
        val matched = rules.firstOrNull { it.regex.containsMatchIn(windowText) }
        return if (matched != null) {
            WhisperSignal(
                risk = WhisperRisk.max(currentRisk, matched.risk),
                detectedPattern = matched.patternName,
                tactic = matched.tactic,
                explanation = matched.explanation,
                suggestedReply = matched.suggestedReply,
            )
        } else {
            WhisperSignal(
                risk = currentRisk,
                detectedPattern = "Monitoring call",
                tactic = "No red flags in latest snippet",
                explanation = "Keep listening calmly. Never share OTPs or transfer money.",
                suggestedReply = "Please send this in writing through official channels.",
            )
        }
    }
}
