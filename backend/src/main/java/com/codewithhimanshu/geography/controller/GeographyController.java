package com.codewithhimanshu.geography.controller;

import com.codewithhimanshu.geography.entity.*;
import com.codewithhimanshu.geography.service.GeographyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/geography")
@CrossOrigin("*")
public class GeographyController {

	@Autowired
	private GeographyService service;

	@GetMapping("/definition")
	public ResponseEntity<?> getDefinition() {
		return ResponseEntity.ok(service.getDefinition());
	}

	@PostMapping("/definition")
	public ResponseEntity<?> saveDefinition(@RequestBody GeographyDefinition def) {
		try {
			return ResponseEntity.ok(service.saveDefinition(def));
		} catch (ResponseStatusException ex) {
			return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getReason()));
		}
	}

	@GetMapping("/country/getAll")
	public List<CountryMaster> getAllCountries() {
		return service.getAllCountries();
	}

	@GetMapping("/country/get/{id}")
	public ResponseEntity<?> getCountryById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getCountryById(id));
	}

	@PostMapping("/country/add")
	public ResponseEntity<?> addCountry(@RequestBody CountryMaster c) {
		try {
			return ResponseEntity.ok(service.saveCountry(c));
		} catch (ResponseStatusException ex) {
			return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getReason()));
		}
	}

	@PutMapping("/country/update/{id}")
	public ResponseEntity<?> updateCountry(@PathVariable Long id, @RequestBody CountryMaster c) {
		return ResponseEntity.ok(service.updateCountry(id, c));
	}

	@DeleteMapping("/country/delete/{id}")
	public ResponseEntity<?> deleteCountry(@PathVariable Long id) {
		service.deleteCountry(id);
		return ResponseEntity.ok(Map.of("message", "Country deleted"));
	}

	@GetMapping("/state/getAll")
	public List<StateMaster> getAllStates() {
		return service.getAllStates();
	}

	@GetMapping("/state/byCountry/{countryId}")
	public List<StateMaster> getStatesByCountry(@PathVariable Long countryId) {
		return service.getStatesByCountry(countryId);
	}

	@GetMapping("/state/get/{id}")
	public ResponseEntity<?> getStateById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getStateById(id));
	}

	@PostMapping("/state/add")
	public ResponseEntity<?> addState(@RequestBody StateMaster s) {
		try {
			return ResponseEntity.ok(service.saveState(s));
		} catch (ResponseStatusException ex) {
			return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getReason()));
		}
	}

	@PutMapping("/state/update/{id}")
	public ResponseEntity<?> updateState(@PathVariable Long id, @RequestBody StateMaster s) {
		return ResponseEntity.ok(service.updateState(id, s));
	}

	@DeleteMapping("/state/delete/{id}")
	public ResponseEntity<?> deleteState(@PathVariable Long id) {
		service.deleteState(id);
		return ResponseEntity.ok(Map.of("message", "State deleted"));
	}

	@GetMapping("/district/getAll")
	public List<DistrictMaster> getAllDistricts() {
		return service.getAllDistricts();
	}

	@GetMapping("/district/byState/{stateId}")
	public List<DistrictMaster> getDistrictsByState(@PathVariable Long stateId) {
		return service.getDistrictsByState(stateId);
	}

	@GetMapping("/district/get/{id}")
	public ResponseEntity<?> getDistrictById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getDistrictById(id));
	}

	@PostMapping("/district/add")
	public ResponseEntity<?> addDistrict(@RequestBody DistrictMaster d) {
		try {
			return ResponseEntity.ok(service.saveDistrict(d));
		} catch (ResponseStatusException ex) {
			return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getReason()));
		}
	}

	@PutMapping("/district/update/{id}")
	public ResponseEntity<?> updateDistrict(@PathVariable Long id, @RequestBody DistrictMaster d) {
		return ResponseEntity.ok(service.updateDistrict(id, d));
	}

	@DeleteMapping("/district/delete/{id}")
	public ResponseEntity<?> deleteDistrict(@PathVariable Long id) {
		service.deleteDistrict(id);
		return ResponseEntity.ok(Map.of("message", "District deleted"));
	}

	@GetMapping("/city/getAll")
	public List<CityMaster> getAllCities() {
		return service.getAllCities();
	}

	@GetMapping("/city/byDistrict/{districtId}")
	public List<CityMaster> getCitiesByDistrict(@PathVariable Long districtId) {
		return service.getCitiesByDistrict(districtId);
	}

	@GetMapping("/city/byPostalCode/{code}")
	public ResponseEntity<?> getCitiesByPostalCode(@PathVariable String code) {
		List<CityMaster> cities = service.getCitiesByPostalCode(code);
		if (cities.isEmpty()) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(Map.of("error", "No city found for postal code: " + code));
		}
		return ResponseEntity.ok(cities);
	}

	@GetMapping("/city/get/{id}")
	public ResponseEntity<?> getCityById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getCityById(id));
	}

	@PostMapping("/city/add")
	public ResponseEntity<?> addCity(@RequestBody CityMaster c) {
		try {
			return ResponseEntity.ok(service.saveCity(c));
		} catch (ResponseStatusException ex) {
			return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getReason()));
		}
	}

	@PutMapping("/city/update/{id}")
	public ResponseEntity<?> updateCity(@PathVariable Long id, @RequestBody CityMaster c) {
		return ResponseEntity.ok(service.updateCity(id, c));
	}

	@DeleteMapping("/city/delete/{id}")
	public ResponseEntity<?> deleteCity(@PathVariable Long id) {
		service.deleteCity(id);
		return ResponseEntity.ok(Map.of("message", "City deleted"));
	}

	@GetMapping("/resolve-postal-code/{code}")
	public ResponseEntity<?> resolvePostalCode(@PathVariable String code) {
		Map<String, Object> resolved = service.resolvePostalCode(code);
		if (resolved == null || resolved.isEmpty()) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(Map.of("error", "No geographic location found for PIN code: " + code));
		}
		return ResponseEntity.ok(resolved);
	}
}