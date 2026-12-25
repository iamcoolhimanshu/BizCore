package com.codewithhimanshu.utils;

public class Port_Constant {

	public final static String LOCAL_HOST = System.getenv("FRONTEND_HOST") != null ? System.getenv("FRONTEND_HOST")
			: "localhost";

	public final static String FRONTEND_PORT_9191 = System.getenv("FRONTEND_PORT") != null
			? System.getenv("FRONTEND_PORT")
			: "2003";

	public final static String BACKEND_PORT_9191 = System.getenv("BACKEND_PORT") != null ? System.getenv("BACKEND_PORT")
			: "9191";

	public final static String SUREOPS_PORT_9090 = System.getenv("SUREOPS_PORT") != null ? System.getenv("SUREOPS_PORT")
			: "9090";

	public final static String JOBPRO_PORT_8087 = System.getenv("JOBPRO_PORT") != null ? System.getenv("JOBPRO_PORT")
			: "8087";

	public final static String SCRIPT_RUNNER_8901 = System.getenv("SCRIPT_RUNNER_PORT") != null
			? System.getenv("SCRIPT_RUNNER_PORT")
			: "8901";

	public final static String APP_BUILD_19001 = System.getenv("APP_BUILD_PORT") != null
			? System.getenv("APP_BUILD_PORT")
			: "19001";

	public final static String SURE_JOB_8089 = System.getenv("SURE_JOB_PORT") != null ? System.getenv("SURE_JOB_PORT")
			: "8089";

	public final static String SURE_COMMUNICATION_19002 = System.getenv("SURE_COMMUNICATION_PORT") != null
			? System.getenv("SURE_COMMUNICATION_PORT")
			: "19002";

	public final static String GITEA_IP_ADDRESS = "try.gitea";
	public final static String GITEA_PORT = "io";

}
