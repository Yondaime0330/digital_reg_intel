// Utility function to log user activities
export const logActivity = async (
  userId: string,
  actionType: 'scorecard' | 'chat' | 'settings' | 'login' | 'notification' | 'regmonitor' | 'regintelx',
  actionDescription: string,
  metadata?: any
) => {
  try {
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.warn('No access token found, skipping activity logging');
      return;
    }

    const requestBody = {
      user_id: userId,
      action_type: actionType,
      action_description: actionDescription,
      metadata: metadata || {},
    };


    const response = await fetch('/api/activity/log', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      console.error('Activity logging failed:', response.status, await response.text());
    }
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw error to avoid breaking the main functionality
  }
};

// Helper functions for common activities
export const logScorecardActivity = async (userId: string, scorecardId: string, complianceScore: number, riskLevel: string) => {
  await logActivity(
    userId,
    'scorecard',
    `Ran DigitalReg Scorecard with score ${complianceScore}`,
    {
      scorecard_id: scorecardId,
      compliance_score: complianceScore,
      risk_level: riskLevel,
    }
  );
};

export const logChatActivity = async (userId: string, sessionId: string, queryText: string) => {
  const truncatedQuery = queryText.length > 50 ? queryText.substring(0, 50) + '...' : queryText;
  await logActivity(
    userId,
    'chat',
    `Asked: "${truncatedQuery}"`,
    {
      session_id: sessionId,
      query_text: queryText,
      link: `/regintelx?sessionId=${sessionId}`,
      action: 'ask'
    }
  );
};


// Chat-specific activity logging
export const logChatRunActivity = async (userId: string, sessionId: string, queryText: string, responseTime?: number) => {
  await logActivity(
    userId,
    'chat',
    `Ran chat query: "${queryText.substring(0, 50)}${queryText.length > 50 ? '...' : ''}"`,
    {
      session_id: sessionId,
      query_text: queryText,
      response_time: responseTime,
      action: 'run',
      link: `/regintelx?sessionId=${sessionId}`,
    }
  );
};


// Scorecard-specific activity logging
export const logScorecardViewActivity = async (userId: string, scorecardId: string, title?: string) => {
  await logActivity(
    userId,
    'scorecard',
    `Viewed scorecard${title ? `: ${title}` : ''}`,
    {
      scorecard_id: scorecardId,
      title: title || 'Scorecard',
      link: `/scorecard/details?id=${scorecardId}`,
      action: 'view'
    }
  );
};

export const logScorecardCreateActivity = async (userId: string, scorecardId: string, complianceScore: number, riskLevel: string, title?: string) => {
  const scorecardTitle = title || `DigitalReg Scorecard (${complianceScore}/10)`;
  await logActivity(
    userId,
    'scorecard',
    `Created scorecard: ${scorecardTitle}`,
    {
      scorecard_id: scorecardId,
      compliance_score: complianceScore,
      risk_level: riskLevel,
      title: scorecardTitle,
      link: `/scorecard/details?id=${scorecardId}`,
      action: 'create'
    }
  );
};

// RegMonitor-specific activity logging
export const logRegMonitorViewActivity = async (userId: string, regulationId: string, regulationTitle: string) => {
  await logActivity(
    userId,
    'regmonitor',
    `Viewed regulatory monitor: ${regulationTitle}`,
    {
      regulation_id: regulationId,
      regulation_title: regulationTitle,
      title: 'Regulatory Monitor',
      link: `/regmonitor/details?id=${regulationId}`,
      action: 'view',
    }
  );
};

export const logRegMonitorSaveActivity = async (userId: string, regulationId: string, regulationTitle: string) => {
  await logActivity(
    userId,
    'regmonitor',
    `Saved regulation: ${regulationTitle}`,
    {
      regulation_id: regulationId,
      regulation_title: regulationTitle,
      title: regulationTitle,
      link: `/regmonitor/details?id=${regulationId}`,
      action: 'save'
    }
  );
};

export const logRegMonitorRemoveActivity = async (userId: string, regulationId: string, regulationTitle: string) => {
  await logActivity(
    userId,
    'regmonitor',
    `Removed regulation: ${regulationTitle}`,
    {
      regulation_id: regulationId,
      regulation_title: regulationTitle,
      title: regulationTitle,
      action: 'remove'
    }
  );
};

// Chat-specific enhanced activity logging
export const logChatViewActivity = async (userId: string, sessionId: string, title?: string) => {
  const chatTitle = title ? title : 'Chat Session';
  await logActivity(
    userId,
    'chat',
    `Viewed chat session: ${chatTitle}`,
    {
      session_id: sessionId,
      title: chatTitle,
      query_text: chatTitle,
      link: `/regintelx?sessionId=${sessionId}`,
      action: 'view'
    }
  );
};

// Settings activity logging
export const logSettingsActivity = async (userId: string, settingType: string, settingValue?: string) => {
  const title = `Updated ${settingType} settings`;
  await logActivity(
    userId,
    'settings',
    title,
    {
      setting_type: settingType,
      title: title,
      link: '/profile-settings',
      action: 'update'
    }
  );
};
