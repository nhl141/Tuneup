package com.tuneup.tuneup;

import org.springframework.boot.SpringApplication;

public class TestTuneupApplication {

	public static void main(String[] args) {
		SpringApplication.from(TuneupApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
